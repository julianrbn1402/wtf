import React, { useState, useCallback, useEffect } from 'react';
import { ReportEntry } from './types';
import LaporanForm from './components/LaporanForm';
import ReportTable from './components/ReportTable';
import { WtfLogoIcon } from './components/icons';

type Tab = 'laporan' | 'report';

const STORAGE_KEY = 'monitoring-dewa-pro-reports';

// Helper to convert '17 Juli 2024' to '2024-07-17'
const migrateDateToISO = (dateString: string): string => {
  if (!dateString || !dateString.includes(' ')) {
    return dateString; // Already in YYYY-MM-DD or invalid format
  }

  const monthMap: { [key: string]: string } = {
    'Januari': '01', 'Februari': '02', 'Maret': '03', 'April': '04', 'Mei': '05', 'Juni': '06',
    'Juli': '07', 'Agustus': '08', 'September': '09', 'Oktober': '10', 'November': '11', 'Desember': '12'
  };
  
  const parts = dateString.split(' ');
  if (parts.length !== 3) return new Date().toISOString().split('T')[0]; // Fallback

  const day = parts[0].padStart(2, '0');
  const month = monthMap[parts[1]];
  const year = parts[2];

  if (day && month && year) {
    return `${year}-${month}-${day}`;
  }

  return new Date().toISOString().split('T')[0]; // Fallback on parsing failure
};


const App: React.FC = () => {
  const [activeTab, setActiveTab] = useState<Tab>('laporan');
  
  const [reports, setReports] = useState<ReportEntry[]>(() => {
    try {
      const savedReports = localStorage.getItem(STORAGE_KEY);
      if (savedReports) {
        let parsedReports: ReportEntry[] = JSON.parse(savedReports);
        // Migrate date format if necessary
        const migratedReports = parsedReports.map(report => ({
          ...report,
          tanggal: migrateDateToISO(report.tanggal)
        }));
        
        // Resave to storage after migration
        if (JSON.stringify(parsedReports) !== JSON.stringify(migratedReports)) {
          localStorage.setItem(STORAGE_KEY, JSON.stringify(migratedReports));
        }

        return migratedReports.sort((a, b) => new Date(b.id).getTime() - new Date(a.id).getTime());
      }
      return [];
    } catch (error) {
      console.error("Gagal memuat laporan dari local storage", error);
      return [];
    }
  });

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(reports));
    } catch (error) {
      console.error("Gagal menyimpan laporan ke local storage", error);
    }
  }, [reports]);

  const addReport = useCallback((newReport: ReportEntry) => {
    setReports(prevReports => [...prevReports, newReport].sort((a, b) => new Date(b.id).getTime() - new Date(a.id).getTime()));
    setActiveTab('report');
  }, []);

  const renderContent = () => {
    switch (activeTab) {
      case 'laporan':
        return <LaporanForm onAddReport={addReport} allReports={reports} />;
      case 'report':
        return <ReportTable reports={reports} />;
      default:
        return null;
    }
  };

  const TabButton: React.FC<{tabName: Tab; label: string}> = ({ tabName, label }) => {
    const isActive = activeTab === tabName;
    return (
      <button
        onClick={() => setActiveTab(tabName)}
        className={`flex-1 sm:flex-none py-4 px-6 text-center text-lg transition-all duration-300 ${
          isActive
            ? 'border-b-4 border-yellow-400 text-amber-700 font-bold'
            : 'text-gray-500 hover:text-amber-700 hover:bg-yellow-50'
        }`}
      >
        {label}
      </button>
    );
  };
  
  return (
    <div className="min-h-screen bg-yellow-100 font-sans flex flex-col">
      <div className="flex-grow">
        <header className="bg-gradient-to-br from-amber-500 to-amber-700 shadow-lg relative overflow-hidden">
          <div className="absolute top-0 left-0 w-full h-full opacity-5" style={{backgroundImage: "url('data:image/svg+xml,%3Csvg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 80 80\" width=\"80\" height=\"80\"%3E%3Cpath fill=\"%23ffffff\" fill-opacity=\"0.4\" d=\"M40 0L40 80M0 40L80 40\"%3E%3C/path%3E%3C/svg%3E')"}}></div>
          <div className="container mx-auto px-4 py-8 flex items-center justify-between relative z-10">
            <div className="flex items-center space-x-4">
              <div className="p-2 bg-yellow-300/25 rounded-full shadow-md">
                  <WtfLogoIcon className="w-12 h-12" />
              </div>
              <h1 className="text-4xl font-bold text-white tracking-wide font-poppins text-shadow-md">
                WORK TIME FOCUS!
              </h1>
            </div>
          </div>
        </header>

        <main className="container mx-auto p-4 sm:p-6 -mt-8 relative z-20">
          <div className="bg-white rounded-lg shadow-xl overflow-hidden">
            <nav className="flex border-b border-gray-200">
              <TabButton tabName="laporan" label="Laporan" />
              <TabButton tabName="report" label="Report" />
            </nav>
            <div className="p-4 sm:p-6">
              {renderContent()}
            </div>
          </div>
        </main>
      </div>
      <footer className="text-center py-4 text-gray-500 text-xs">
        by Julian Robin
      </footer>
    </div>
  );
};

export default App;