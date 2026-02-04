import { useState } from 'react'

export const useFileDownload = () => {
  const [downloadingType, setDownloadingType] = useState(null)
  const [error, setError] = useState(null)

  const handleDownload = async (url, filename, type) => {
    try {
      setDownloadingType(type)
      setError(null)
      // Simulate download delay
      await new Promise(resolve => setTimeout(resolve, 1500));

      // Create a dummy blob
      const dummyContent = type === 'excel' ? 'Mock Excel Data' : 'Mock PDF Data';
      const blob = new Blob([dummyContent], { type: 'text/plain' });

      const downloadUrl = window.URL.createObjectURL(blob)
      const a = document.createElement('a')
      a.href = downloadUrl
      a.download = filename || (type === 'excel' ? 'report.xlsx' : 'report.pdf')
      document.body.appendChild(a)
      a.click()
      a.remove()
      window.URL.revokeObjectURL(downloadUrl)
    } catch (err) {
      console.error('Download error:', err)
      const msg = `En este momento no es posible descargar el ${type === 'excel' ? 'Excel' : 'PDF'}: \n${err.message}`
      setError(msg)
      alert(msg)
    } finally {
      setDownloadingType(null)
    }
  }

  return { handleDownload, downloadingType, error }
}
