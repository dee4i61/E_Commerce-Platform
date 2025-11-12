import React from 'react';
import { Upload, File, Trash2 } from 'lucide-react';

const DocumentUpload = ({ document, documentName, onDocumentChange }) => {
  const handleFileUpload = (event) => {
    const file = event.target.files[0];
    if (file) {
      // Check if file is PDF
      if (file.type !== 'application/pdf') {
        alert('Please select a PDF file only');
        return;
      }
      
      // Check file size (limit to 10MB)
      if (file.size > 10 * 1024 * 1024) {
        alert('File size should be less than 10MB');
        return;
      }
      
      onDocumentChange(file, file.name);
    }
  };

  const handleRemoveFile = () => {
    onDocumentChange(null, '');
  };

  return (
    <div>
      <label className="block text-sm font-medium text-gray-700 mb-2">Upload Quotation Document (PDF)</label>
      {!document ? (
        <div className="border-2 border-dashed border-gray-300 rounded-lg p-6 text-center hover:border-gray-400 transition-colors">
          <input
            type="file"
            accept=".pdf"
            onChange={handleFileUpload}
            className="hidden"
            id="pdf-upload"
          />
          <label htmlFor="pdf-upload" className="cursor-pointer">
            <Upload className="h-8 w-8 text-gray-400 mx-auto mb-2" />
            <p className="text-sm text-gray-600">
              <span className="text-blue-600 hover:text-blue-500">Click to upload</span> or drag and drop
            </p>
            <p className="text-xs text-gray-500 mt-1">PDF files only, max 10MB</p>
          </label>
        </div>
      ) : (
        <div className="border border-gray-300 rounded-lg p-4 bg-gray-50">
          <div className="flex items-center justify-between">
            <div className="flex items-center">
              <File className="h-6 w-6 text-red-500 mr-3" />
              <div>
                <p className="text-sm font-medium text-gray-900">{documentName}</p>
                <p className="text-xs text-gray-500">
                  {(document.size / 1024 / 1024).toFixed(2)} MB
                </p>
              </div>
            </div>
            <button
              onClick={handleRemoveFile}
              className="text-red-500 hover:text-red-700 p-1"
              title="Remove file"
            >
              <Trash2 className="h-4 w-4" />
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default DocumentUpload;