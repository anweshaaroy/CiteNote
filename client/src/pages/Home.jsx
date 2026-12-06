import Sidebar from '../components/Sidebar';
import SearchBar from '../components/SearchBar';
import ReportViewer from '../components/ReportViewer';
import SourceCards from '../components/SourceCards';

export default function Home() {
  return (
    <div className="flex min-h-screen">
      <Sidebar />
      <main className="flex-1 p-6 space-y-6">
        <SearchBar />
        <ReportViewer />
        <SourceCards />
      </main>
    </div>
  );
}
