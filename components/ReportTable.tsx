import React, { useState } from 'react';
import * as XLSX from 'xlsx';
import { ReportEntry } from '../types';
import { DownloadIcon } from './icons';

interface ReportTableProps {
  reports: ReportEntry[];
}

const ReportTable: React.FC<ReportTableProps> = ({ reports }) => {
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');

  if (reports.length === 0) {
    return (
      <div className="text-center py-16">
        <h3 className="text-xl font-semibold text-gray-700">Belum ada laporan yang dibuat.</h3>
        <p className="text-gray-500 mt-2">Silakan isi form di tab 'Laporan' untuk memulai.</p>
      </div>
    );
  }

  const formatDisplayDate = (isoDate: string) => {
    // Adding T00:00:00 avoids timezone issues where new Date() might interpret the date as the previous day.
    return new Date(isoDate + 'T00:00:00').toLocaleDateString('id-ID', {
      day: 'numeric',
      month: 'long',
      year: 'numeric',
    });
  };

  const handleDownload = () => {
    let reportsToDownload = reports;

    // Filter reports if a valid date range is provided
    if (startDate && endDate) {
      reportsToDownload = reports.filter(r => {
        return r.tanggal >= startDate && r.tanggal <= endDate;
      });
    }

    if (reportsToDownload.length === 0) {
      alert("Tidak ada data laporan pada rentang tanggal yang dipilih.");
      return;
    }

    const dataForExcel = reportsToDownload.map(r => ({
      'Tanggal': formatDisplayDate(r.tanggal),
      'Shift': r.shift,
      'Waktu': r.waktu,
      'Unit': r.unit,
      'Material': r.material || '-',
      'Jumlah Ritase': r.jumlahRitase,
      'HM Awal': parseFloat(r.hmAwal.toFixed(1)),
      'HM Akhir': parseFloat(r.hmAkhir.toFixed(1)),
      'HM (jam)': parseFloat(r.selisihHM.toFixed(1)),
      'Lama Delay (menit)': parseFloat(r.lamaDelay.toFixed(1)),
      'Productivity (bcm/jam)': parseFloat(r.productivity.toFixed(1)),
      'Problem: Delay/Hujan/Breakdown': r.delayWaitEquipment || '-',
      'Problem: Productivity': r.problemProductivity || '-',
    }));

    const ws = XLSX.utils.json_to_sheet(dataForExcel);
    const range = XLSX.utils.decode_range(ws['!ref']);
    ws['!autofilter'] = { ref: XLSX.utils.encode_range(range) };
    
    const headerKeys = Object.keys(dataForExcel[0] || {});
    const colWidths = headerKeys.map(key => ({
      wch: Math.max(
        key.length,
        ...dataForExcel.map(row => String((row as any)[key] || '').length)
      ) + 2
    }));
    ws['!cols'] = colWidths;
    
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, 'Laporan Work Time Focus');

    const date = new Date().toISOString().slice(0, 10);
    XLSX.writeFile(wb, `laporan-work-time-focus-${date}.xlsx`);
  };

  const tableHeaders = [
    'Tanggal', 'Shift', 'Waktu', 'Unit', 'Material', 'Ritase', 'HM Awal', 'HM Akhir',
    'HM (jam)', 'Delay (menit)', 'Prod (bcm/jam)', 'Delay/Hujan/Breakdown', 'Problem Prod'
  ];

  return (
    <div>
      <div className="bg-yellow-50 p-4 rounded-lg border border-gray-200 mb-6">
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 items-end">
            <div>
              <label htmlFor="startDate" className="block text-sm font-medium text-gray-700 mb-1">Tanggal Awal</label>
              <input type="date" id="startDate" value={startDate} onChange={e => setStartDate(e.target.value)} className="w-full p-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-yellow-500"/>
            </div>
            <div>
              <label htmlFor="endDate" className="block text-sm font-medium text-gray-700 mb-1">Tanggal Akhir</label>
              <input type="date" id="endDate" value={endDate} onChange={e => setEndDate(e.target.value)} className="w-full p-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-yellow-500"/>
            </div>
            <div className="flex items-end h-full">
              <button
                onClick={handleDownload}
                className="w-full inline-flex items-center justify-center px-4 py-2 bg-amber-600 text-white font-semibold rounded-lg shadow-md hover:bg-amber-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-yellow-500 transition-all duration-300"
                aria-label="Download Laporan sebagai Excel"
              >
                <DownloadIcon className="w-5 h-5 mr-2" />
                Download Excel
              </button>
            </div>
        </div>
        {(startDate || endDate) && <p className="text-xs text-gray-500 mt-2">Kosongkan tanggal untuk mengunduh semua laporan.</p>}
      </div>

      <div className="overflow-x-auto">
        <table className="min-w-full bg-white divide-y divide-gray-200">
          <thead className="bg-gray-100">
            <tr>
              {tableHeaders.map(header => (
                <th key={header} scope="col" className="px-4 py-3 text-left text-xs font-medium text-gray-600 uppercase tracking-wider">
                  {header}
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-200">
            {reports.map((report) => (
              <tr key={report.id} className="hover:bg-yellow-50 transition-colors">
                <td className="px-4 py-3 whitespace-nowrap text-sm text-gray-700">{formatDisplayDate(report.tanggal)}</td>
                <td className="px-4 py-3 whitespace-nowrap text-sm text-gray-700">{report.shift}</td>
                <td className="px-4 py-3 whitespace-nowrap text-sm text-gray-700">{report.waktu}</td>
                <td className="px-4 py-3 whitespace-nowrap text-sm font-semibold text-amber-700">{report.unit}</td>
                <td className="px-4 py-3 whitespace-nowrap text-sm text-gray-700">{report.material || '-'}</td>
                <td className="px-4 py-3 whitespace-nowrap text-sm text-gray-700">{report.jumlahRitase}</td>
                <td className="px-4 py-3 whitespace-nowrap text-sm text-gray-700">{report.hmAwal.toFixed(1)}</td>
                <td className="px-4 py-3 whitespace-nowrap text-sm text-gray-700">{report.hmAkhir.toFixed(1)}</td>
                <td className="px-4 py-3 whitespace-nowrap text-sm font-bold text-amber-600">{report.selisihHM.toFixed(1)}</td>
                <td className="px-4 py-3 whitespace-nowrap text-sm text-orange-600">{report.lamaDelay.toFixed(1)}</td>
                <td className="px-4 py-3 whitespace-nowrap text-sm font-bold text-amber-600">{report.productivity.toFixed(1)}</td>
                <td className="px-4 py-3 text-sm text-red-600 max-w-[200px] overflow-hidden text-ellipsis whitespace-nowrap" title={report.delayWaitEquipment}>{report.delayWaitEquipment || '-'}</td>
                <td className="px-4 py-3 text-sm text-red-600 max-w-[200px] overflow-hidden text-ellipsis whitespace-nowrap" title={report.problemProductivity}>{report.problemProductivity || '-'}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default ReportTable;