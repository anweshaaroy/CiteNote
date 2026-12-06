import {
  BorderStyle,
  Document,
  ExternalHyperlink,
  HeadingLevel,
  Packer,
  Paragraph,
  ShadingType,
  Table,
  TableCell,
  TableRow,
  TextRun,
  WidthType,
} from 'docx';

const INLINE_TOKEN_RE =
  /(\*\*[^*]+\*\*|\*[^*]+\*|`[^`]+`|\[[^\]]+\]\(https?:\/\/[^)]+\)|\[\d+(?:\s*,\s*\d+)*\])/g;

function parseInlineRuns(text) {
  const value = String(text || '');
  if (!value) return [new TextRun('')];

  const runs = [];
  let lastIdx = 0;

  for (const match of value.matchAll(INLINE_TOKEN_RE)) {
    const idx = match.index ?? 0;
    if (idx > lastIdx) {
      runs.push(new TextRun({ text: value.slice(lastIdx, idx) }));
    }

    const token = match[0];
    if (token.startsWith('**') && token.endsWith('**')) {
      runs.push(new TextRun({ text: token.slice(2, -2), bold: true }));
    } else if (token.startsWith('*') && token.endsWith('*')) {
      runs.push(new TextRun({ text: token.slice(1, -1), italics: true }));
    } else if (token.startsWith('`') && token.endsWith('`')) {
      runs.push(
        new TextRun({
          text: token.slice(1, -1),
          font: 'Consolas',
          size: 20,
          color: '312E81',
        })
      );
    } else if (token.startsWith('[') && token.includes('](')) {
      const splitIdx = token.indexOf('](');
      const label = token.slice(1, splitIdx);
      const url = token.slice(splitIdx + 2, -1);
      runs.push(
        new ExternalHyperlink({
          link: url,
          children: [
            new TextRun({
              text: label,
              style: 'Hyperlink',
              color: '4F46E5',
              underline: {},
            }),
          ],
        })
      );
    } else {
      runs.push(
        new TextRun({
          text: token,
          superScript: true,
          bold: true,
          color: '4F46E5',
          size: 18,
        })
      );
    }

    lastIdx = idx + token.length;
  }

  if (lastIdx < value.length) {
    runs.push(new TextRun({ text: value.slice(lastIdx) }));
  }

  return runs.length ? runs : [new TextRun(value)];
}

function isTableLine(line) {
  const trimmed = line.trim();
  return trimmed.startsWith('|') && trimmed.endsWith('|');
}

function isTableSeparator(line) {
  return /^\|(?:\s*:?-{2,}:?\s*\|)+\s*$/.test(line.trim());
}

function parseTableRow(line) {
  return line
    .trim()
    .slice(1, -1)
    .split('|')
    .map((cell) => cell.trim());
}

function buildDocxTable(tableLines) {
  const parsedRows = tableLines
    .filter((line) => !isTableSeparator(line))
    .map(parseTableRow);

  if (!parsedRows.length) return null;

  const colCount = Math.max(...parsedRows.map((r) => r.length));
  const cellBorder = {
    style: BorderStyle.SINGLE,
    size: 4,
    color: 'CBD5E1',
  };

  return new Table({
    width: { size: 100, type: WidthType.PERCENTAGE },
    rows: parsedRows.map((cells, rowIdx) => {
      const isHeader = rowIdx === 0;
      const padded = Array.from({ length: colCount }, (_, i) => cells[i] || '');
      return new TableRow({
        tableHeader: isHeader,
        children: padded.map(
          (cellText) =>
            new TableCell({
              shading: isHeader
                ? { type: ShadingType.CLEAR, fill: 'F1F5F9', color: 'auto' }
                : undefined,
              borders: {
                top: cellBorder,
                bottom: cellBorder,
                left: cellBorder,
                right: cellBorder,
              },
              margins: { top: 100, bottom: 100, left: 140, right: 140 },
              children: [
                new Paragraph({
                  children: isHeader
                    ? [new TextRun({ text: cellText.replace(/\*\*/g, ''), bold: true, size: 20 })]
                    : parseInlineRuns(cellText),
                }),
              ],
            })
        ),
      });
    }),
  });
}

function markdownToDocxBlocks(markdown) {
  const lines = String(markdown || '').split(/\r?\n/);
  const blocks = [];
  let i = 0;

  while (i < lines.length) {
    const line = lines[i];
    const trimmed = line.trim();

    if (!trimmed) {
      i++;
      continue;
    }

    if (trimmed.startsWith('```')) {
      const codeLines = [];
      i++;
      while (i < lines.length && !lines[i].trim().startsWith('```')) {
        codeLines.push(lines[i]);
        i++;
      }
      i++;
      blocks.push(
        new Paragraph({
          shading: { type: ShadingType.CLEAR, fill: 'F8FAFC', color: 'auto' },
          spacing: { before: 120, after: 140 },
          children: [
            new TextRun({
              text: codeLines.join('\n'),
              font: 'Consolas',
              size: 19,
              color: '1E293B',
            }),
          ],
        })
      );
      continue;
    }

    if (isTableLine(trimmed)) {
      const tableLines = [];
      while (i < lines.length && isTableLine(lines[i].trim())) {
        tableLines.push(lines[i]);
        i++;
      }
      const table = buildDocxTable(tableLines);
      if (table) {
        blocks.push(table);
        blocks.push(new Paragraph({ text: '', spacing: { after: 120 } }));
      }
      continue;
    }

    const headingMatch = /^(#{1,4})\s+(.+)$/.exec(trimmed);
    if (headingMatch) {
      const level = headingMatch[1].length;
      const headingLevel =
        level === 1
          ? HeadingLevel.HEADING_1
          : level === 2
            ? HeadingLevel.HEADING_2
            : HeadingLevel.HEADING_3;
      blocks.push(
        new Paragraph({
          heading: headingLevel,
          spacing: { before: 240, after: 100 },
          children: parseInlineRuns(headingMatch[2].trim()),
        })
      );
      i++;
      continue;
    }

    if (trimmed.startsWith('>')) {
      const quoteText = trimmed.replace(/^>\s?/, '');
      blocks.push(
        new Paragraph({
          indent: { left: 360 },
          border: {
            left: { style: BorderStyle.SINGLE, size: 16, color: '6366F1', space: 10 },
          },
          spacing: { before: 100, after: 120 },
          children: parseInlineRuns(quoteText),
        })
      );
      i++;
      continue;
    }

    const bulletMatch = /^[-*+]\s+(.+)$/.exec(trimmed);
    if (bulletMatch) {
      blocks.push(
        new Paragraph({
          bullet: { level: 0 },
          spacing: { after: 80 },
          children: parseInlineRuns(bulletMatch[1]),
        })
      );
      i++;
      continue;
    }

    const orderedMatch = /^(\d+)\.\s+(.+)$/.exec(trimmed);
    if (orderedMatch) {
      blocks.push(
        new Paragraph({
          indent: { left: 360 },
          spacing: { after: 80 },
          children: [
            new TextRun({ text: `${orderedMatch[1]}. `, bold: true }),
            ...parseInlineRuns(orderedMatch[2]),
          ],
        })
      );
      i++;
      continue;
    }

    blocks.push(
      new Paragraph({
        spacing: { after: 140 },
        children: parseInlineRuns(trimmed),
      })
    );
    i++;
  }

  return blocks;
}

/**
 * Generate and trigger a client-side .docx download for a research session.
 */
export async function downloadResearchDocx(session, filename) {
  const sources = session?.sources || [];
  const dateLabel = session?.createdAt
    ? new Date(session.createdAt).toLocaleDateString(undefined, {
        month: 'short',
        day: 'numeric',
        year: 'numeric',
      })
    : '';
  const durationLabel = session?.durationMs
    ? `${(session.durationMs / 1000).toFixed(1)}s`
    : '';
  const depthLabel = session?.searchDepth === 'advanced' ? 'Deep Search' : 'Quick Search';
  const metaParts = [
    `${sources.length} sources`,
    durationLabel,
    depthLabel,
    dateLabel,
  ].filter(Boolean);

  const children = [
    new Paragraph({
      heading: HeadingLevel.TITLE,
      spacing: { after: 100 },
      children: [new TextRun({ text: session?.query || 'CiteNote Research Report' })],
    }),
    new Paragraph({
      spacing: { after: 240 },
      children: [
        new TextRun({
          text: `Generated by CiteNote  •  ${metaParts.join('  •  ')}`,
          color: '64748B',
          size: 20,
        }),
      ],
    }),
    ...markdownToDocxBlocks(session?.reportMarkdown),
  ];

  const hasReferences = /^##\s+(references|sources)\b/im.test(session?.reportMarkdown || '');
  if (sources.length > 0 && !hasReferences) {
    children.push(
      new Paragraph({
        heading: HeadingLevel.HEADING_2,
        spacing: { before: 280, after: 120 },
        children: [new TextRun({ text: 'References' })],
      })
    );

    for (const source of sources) {
      const safeUrl = /^https?:\/\//i.test(source.url || '') ? source.url : null;
      children.push(
        new Paragraph({
          spacing: { after: 90 },
          children: [
            new TextRun({ text: `[${source.index}] `, bold: true, color: '4F46E5' }),
            new TextRun({ text: `${source.title || 'Source'} — `, bold: true }),
            safeUrl
              ? new ExternalHyperlink({
                  link: safeUrl,
                  children: [
                    new TextRun({
                      text: safeUrl,
                      style: 'Hyperlink',
                      color: '4F46E5',
                      underline: {},
                    }),
                  ],
                })
              : new TextRun({ text: source.url || '' }),
          ],
        })
      );
    }
  }

  const doc = new Document({
    styles: {
      default: {
        document: {
          run: {
            font: 'Calibri',
            size: 22,
            color: '1E293B',
          },
        },
      },
    },
    sections: [{ children }],
  });

  const blob = await Packer.toBlob(doc);
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  link.remove();
  URL.revokeObjectURL(url);
}
