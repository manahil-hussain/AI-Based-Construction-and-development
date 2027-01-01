import React, { useEffect, useState } from 'react';
import { jsPDF } from 'jspdf';
import './AdminPortal.css';

async function request(url, options = {}) {
  const response = await fetch(url, {
    ...options,
    headers: {
      ...(options.body ? { 'Content-Type': 'application/json' } : {}),
      ...options.headers
    }
  });
  const body = response.status === 204 ? null : await response.json().catch(() => ({}));
  if (!response.ok) throw new Error(body.error || 'Request failed');
  return body;
}

const formatValue = (value) => {
  if (value === null || value === undefined || value === '') return '—';
  if (typeof value === 'object') return JSON.stringify(value, null, 2);
  return String(value);
};

function downloadReportPdf(report) {
  const pdf = new jsPDF();
  let y = 18;
  pdf.setFont('helvetica', 'bold');
  pdf.setFontSize(16);
  pdf.text('ARCHIE User Report', 14, y);
  y += 12;
  pdf.setFont('helvetica', 'normal');
  pdf.setFontSize(10);

  const lines = [
    `Report ID: ${report.id}`,
    `Visitor ID: ${report.visitorId}`,
    `Type: ${report.type}`,
    `Submitted: ${report.createdAt ? new Date(report.createdAt).toLocaleString() : '—'}`,
    '',
    'Budget:',
    formatValue(report.budget),
    '',
    'Selections:',
    formatValue(report.selections)
  ];

  lines.forEach((line) => {
    const split = pdf.splitTextToSize(String(line), 180);
    split.forEach((textLine) => {
      if (y > 278) {
        pdf.addPage();
        y = 18;
      }
      pdf.text(textLine, 14, y);
      y += 5;
    });
  });

  pdf.save(`archie-report-${report.id}.pdf`);
}

function AdminPortal() {
  const [reports, setReports] = useState([]);
  const [contacts, setContacts] = useState([]);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);

  const loadReports = async () => {
    setLoading(true);
    setError('');
    try {
      const [reportData, contactData] = await Promise.all([
        request('/api/admin/reports'),
        request('/api/admin/contacts')
      ]);
      setReports(reportData);
      setContacts(contactData);
    } catch (requestError) {
      setError(requestError.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadReports();
  }, []);

  const deleteReport = async (id) => {
    if (!window.confirm('Delete this report?')) return;
    setError('');
    try {
      await request(`/api/admin/reports/${id}`, { method: 'DELETE' });
      await loadReports();
    } catch (requestError) {
      setError(requestError.message);
    }
  };

  const deleteContact = async (id) => {
    if (!window.confirm('Delete this contact inquiry?')) return;
    setError('');
    try {
      await request(`/api/admin/contacts/${id}`, { method: 'DELETE' });
      await loadReports();
    } catch (requestError) {
      setError(requestError.message);
    }
  };

  return (
    <main className="admin-page">
      <header className="admin-header">
        <div>
          <h1>Admin Portal</h1>
          <p>User Selection & Budget Reports</p>
        </div>
        <button type="button" onClick={loadReports}>Refresh</button>
      </header>

      {error && <p className="admin-error" role="alert">{error}</p>}

      <section className="admin-panel">
        <h2>Contact Inquiries</h2>
        <div className="admin-table-wrap">
          <table>
            <thead>
              <tr>
                <th>Submitted</th><th>Name</th><th>Email</th><th>Phone</th>
                <th>Project Type</th><th>Message</th><th>Action</th>
              </tr>
            </thead>
            <tbody>
              {contacts.map((contact) => (
                <tr key={contact.id}>
                  <td>{contact.createdAt ? new Date(contact.createdAt).toLocaleString() : '—'}</td>
                  <td>{contact.name}</td>
                  <td>{contact.email}</td>
                  <td>{contact.phone || '—'}</td>
                  <td>{contact.projectType || '—'}</td>
                  <td>{contact.message || '—'}</td>
                  <td><button type="button" className="admin-delete" onClick={() => deleteContact(contact.id)}>Delete</button></td>
                </tr>
              ))}
              {contacts.length === 0 && (
                <tr><td colSpan="7">No contact inquiries received yet.</td></tr>
              )}
            </tbody>
          </table>
        </div>
      </section>

      <section className="admin-panel">
        <h2>User Selection & Budget Reports</h2>
        {loading ? (
          <p>Loading reports...</p>
        ) : (
          <div className="admin-table-wrap">
            <table>
              <thead>
                <tr>
                  <th>Submitted</th>
                  <th>Visitor</th>
                  <th>Type</th>
                  <th>Budget</th>
                  <th>Selections</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {reports.map((report) => (
                  <tr key={report.id}>
                    <td>{report.createdAt ? new Date(report.createdAt).toLocaleString() : '—'}</td>
                    <td>{report.visitorId}</td>
                    <td>{report.type}</td>
                    <td><pre>{formatValue(report.budget)}</pre></td>
                    <td><pre>{formatValue(report.selections)}</pre></td>
                    <td className="admin-actions">
                      <button type="button" onClick={() => downloadReportPdf(report)}>Download PDF</button>
                      <button type="button" className="admin-delete" onClick={() => deleteReport(report.id)}>Delete</button>
                    </td>
                  </tr>
                ))}
                {reports.length === 0 && (
                  <tr><td colSpan="6">No user reports received yet.</td></tr>
                )}
              </tbody>
            </table>
          </div>
        )}
      </section>
      <p className="admin-access-note">No authentication enabled; this URL is publicly accessible.</p>
    </main>
  );
}

export default AdminPortal;
