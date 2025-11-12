"use client";

import React, { useState } from 'react';
import { X, Upload, Download, FileSpreadsheet, AlertCircle, CheckCircle, Clock, FileX, Info } from 'lucide-react';
import { importMainProducts, importSubProducts } from '@/services/products';
import { toast } from '../Tost/Tost';

const BulkImportProductsModal = ({ isOpen, onClose, onImportSuccess }) => {
  const [activeTab, setActiveTab] = useState('main'); // 'main' or 'sub'
  const [mainFile, setMainFile] = useState(null);
  const [subFile, setSubFile] = useState(null);
  const [loading, setLoading] = useState(false);
  const [importResult, setImportResult] = useState(null);
  const [error, setError] = useState('');

  if (!isOpen) return null;

  // Download template functions
  const downloadMainProductTemplate = () => {
    const link = document.createElement('a');
    link.href = '/main_product.xlsx'; // Excel file from public folder
    link.download = 'main-products-template.xlsx';
    link.click();
  };

  const downloadSubProductTemplate = () => {
    const link = document.createElement('a');
    link.href = '/sub_product.xlsx'; // Excel file from public folder
    link.download = 'sub-products-template.xlsx';
    link.click();
  };

  // Handle file selection
  const handleFileChange = (e, type) => {
    const file = e.target.files[0];
    if (type === 'main') {
      setMainFile(file);
    } else {
      setSubFile(file);
    }
    setImportResult(null);
    setError('');
  };

  // Handle import with improved response handling
  const handleImport = async (type) => {
    const file = type === 'main' ? mainFile : subFile;
    
    if (!file) {
      setError('Please select a file first');
      return;
    }

    // Validate file type
    const validTypes = [
      'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
      'application/vnd.ms-excel',
      'text/csv'
    ];
    
    if (!validTypes.includes(file.type)) {
      setError('Please select a valid Excel file (.xlsx, .xls, .csv)');
      return;
    }

    try {
      setLoading(true);
      setError('');
      setImportResult(null);

      let result;
      if (type === 'main') {
        result = await importMainProducts(file);
      } else {
        result = await importSubProducts(file);
      }

      setImportResult(result);
      
      // Show appropriate toast messages based on API response
      if (result.success) {
        toast.success(result.message || `${type === 'main' ? 'Main' : 'Sub'} products imported successfully`, 3000);
      } else {
        // Handle case where no products were imported but it's not an error
        if (result.skipped && result.skipped.length > 0) {
          toast.warning(result.message || 'Import completed with issues', 4000);
        } else {
          toast.error(result.message || result.error || 'Import failed', 5000);
        }
      }
      
      // Reset file selection only on successful import
      if (result.success) {
        if (type === 'main') {
          setMainFile(null);
        } else {
          setSubFile(null);
        }

        // Call success callback if provided and import was successful
        if (onImportSuccess) {
          onImportSuccess();
        }
      }

    } catch (err) {
      setError(err.message);
      toast.error(err.message, 5000);
    } finally {
      setLoading(false);
    }
  };

  const handleClose = () => {
    setMainFile(null);
    setSubFile(null);
    setImportResult(null);
    setError('');
    setActiveTab('main');
    onClose();
  };

  return (
    <div className="fixed inset-0 bg-black/50 bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-xl shadow-2xl max-w-4xl w-full max-h-[90vh] overflow-hidden">
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b border-gray-200">
          <div className="flex items-center space-x-3">
            <FileSpreadsheet className="w-6 h-6 text-blue-600" />
            <h2 className="text-xl font-semibold text-gray-900">Bulk Import Products</h2>
          </div>
          <button
            onClick={handleClose}
            className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
          >
            <X className="w-5 h-5 text-gray-500" />
          </button>
        </div>

        {/* Tabs */}
        <div className="flex border-b border-gray-200">
          <button
            onClick={() => setActiveTab('main')}
            className={`flex-1 px-6 py-3 text-sm font-medium transition-colors ${
              activeTab === 'main'
                ? 'border-b-2 border-blue-600 text-blue-600 bg-blue-50'
                : 'text-gray-500 hover:text-gray-700 hover:bg-gray-50'
            }`}
          >
            Import Main Products
          </button>
          <button
            onClick={() => setActiveTab('sub')}
            className={`flex-1 px-6 py-3 text-sm font-medium transition-colors ${
              activeTab === 'sub'
                ? 'border-b-2 border-blue-600 text-blue-600 bg-blue-50'
                : 'text-gray-500 hover:text-gray-700 hover:bg-gray-50'
            }`}
          >
            Import Sub Products
          </button>
        </div>

        {/* Content */}
        <div className="p-6 max-h-[70vh] overflow-y-auto">
          {activeTab === 'main' ? (
            <MainProductImport
              file={mainFile}
              onFileChange={(e) => handleFileChange(e, 'main')}
              onImport={() => handleImport('main')}
              onDownloadTemplate={downloadMainProductTemplate}
              loading={loading}
              error={error}
              importResult={importResult}
            />
          ) : (
            <SubProductImport
              file={subFile}
              onFileChange={(e) => handleFileChange(e, 'sub')}
              onImport={() => handleImport('sub')}
              onDownloadTemplate={downloadSubProductTemplate}
              loading={loading}
              error={error}
              importResult={importResult}
            />
          )}
        </div>
      </div>
    </div>
  );
};


const ImportInstructions = () => (
  <div className="border border-blue-200 bg-blue-50 rounded-lg p-4 mb-6">
    <div className="flex items-start space-x-2">
      <Info className="w-4 h-4 text-blue-600 mt-0.5" />
      <div className="text-sm text-blue-900">
        <p className="font-medium mb-2">Import Rules</p>
        <ul className="list-disc list-inside space-y-1">
          <li>No special characters allowed (only letters, numbers, spaces).</li>
          <li>Keywords → no spaces, only comma (,) separated.</li>
          <li>CustomerType → only b2b or b2c, must be lowercase (no capital letters).</li>
          <li>MainTitle → must exactly match an existing MainProduct title.</li>
        </ul>
      </div>
    </div>
  </div>
);

// Main Product Import Component
const MainProductImport = ({ file, onFileChange, onImport, onDownloadTemplate, loading, error, importResult }) => (
  <div className="space-y-6">
    {/* Template Download */}
    <div className="border border-gray-200 rounded-lg p-4">
      <div className="flex items-center justify-between">
        <div>
          <h4 className="font-medium text-gray-900">Download Template</h4>
          <p className="text-sm text-gray-600">Get the Excel template with sample data</p>
        </div>
        <button
          onClick={onDownloadTemplate}
          className="flex items-center space-x-2 px-4 py-2 bg-green-600 hover:bg-green-700 text-white rounded-lg transition-colors"
        >
          <Download className="w-4 h-4" />
          <span>Download Template</span>
        </button>
      </div>
    </div>
    <ImportInstructions />

    {/* File Upload */}
    <FileUploadSection
      file={file}
      onFileChange={onFileChange}
      onImport={onImport}
      loading={loading}
      accept=".xlsx,.xls,.csv"
      title="Upload Main Products File"
      inputId="main-file-upload"
    />
    


    {/* Results */}
    <ImportResults error={error} importResult={importResult} type="main" />
  </div>
);

// Sub Product Import Component
const SubProductImport = ({ file, onFileChange, onImport, onDownloadTemplate, loading, error, importResult }) => (
  <div className="space-y-6">
    {/* Template Download */}
    <div className="border border-gray-200 rounded-lg p-4">
      <div className="flex items-center justify-between">
        <div>
          <h4 className="font-medium text-gray-900">Download Template</h4>
          <p className="text-sm text-gray-600">Get the Excel template with sample data</p>
        </div>
        <button
          onClick={onDownloadTemplate}
          className="flex items-center space-x-2 px-4 py-2 bg-green-600 hover:bg-green-700 text-white rounded-lg transition-colors"
        >
          <Download className="w-4 h-4" />
          <span>Download Template</span>
        </button>
      </div>
    </div>
    <ImportInstructions />

    {/* File Upload */}
    <FileUploadSection
      file={file}
      onFileChange={onFileChange}
      onImport={onImport}
      loading={loading}
      accept=".xlsx,.xls,.csv"
      title="Upload Sub Products File"
      inputId="sub-file-upload"
    />

    {/* Results */}
    <ImportResults error={error} importResult={importResult} type="sub" />
  </div>
);

// Reusable File Upload Section with unique IDs
const FileUploadSection = ({ file, onFileChange, onImport, loading, accept, title, inputId }) => (
  <div className="border-2 border-dashed border-gray-300 rounded-lg p-6">
    <div className="text-center">
      <Upload className="w-12 h-12 text-gray-400 mx-auto mb-4" />
      <h4 className="text-lg font-medium text-gray-900 mb-2">{title}</h4>
      
      <input
        type="file"
        accept={accept}
        onChange={onFileChange}
        className="hidden"
        id={inputId}
      />
      
      <label
        htmlFor={inputId}
        className="inline-flex items-center px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg cursor-pointer transition-colors"
      >
        <FileSpreadsheet className="w-4 h-4 mr-2" />
        Choose File
      </label>
      
      {file && (
        <div className="mt-4 p-3 bg-gray-50 rounded-lg">
          <p className="text-sm text-gray-700">
            Selected: <span className="font-medium">{file.name}</span>
          </p>
          <p className="text-xs text-gray-500">
            Size: {(file.size / 1024 / 1024).toFixed(2)} MB
          </p>
        </div>
      )}
      
      <button
        onClick={onImport}
        disabled={!file || loading}
        className="mt-4 w-full flex items-center justify-center px-6 py-3 bg-green-600 hover:bg-green-700 disabled:bg-gray-400 text-white rounded-lg transition-colors disabled:cursor-not-allowed"
      >
        {loading ? (
          <>
            <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
            Importing...
          </>
        ) : (
          <>
            <Upload className="w-4 h-4 mr-2" />
            Import Products
          </>
        )}
      </button>
    </div>
  </div>
);

// Enhanced Import Results Component with better handling for "No products imported" scenario
const ImportResults = ({ error, importResult, type }) => (
  <>
    {/* Error Display */}
    {error && (
      <div className="border border-red-200 bg-red-50 rounded-lg p-4">
        <div className="flex items-center space-x-2">
          <AlertCircle className="w-5 h-5 text-red-600" />
          <h4 className="font-medium text-red-900">Import Failed</h4>
        </div>
        <p className="text-sm text-red-800 mt-2">{error}</p>
      </div>
    )}

    {/* Import Results Display */}
    {importResult && (
      <div className="space-y-4">
        {/* Success Case */}
        {importResult.success && (
          <div className="border border-green-200 bg-green-50 rounded-lg p-4">
            <div className="flex items-center space-x-2">
              <CheckCircle className="w-5 h-5 text-green-600" />
              <h4 className="font-medium text-green-900">Import Successfully Completed</h4>
            </div>
            <p className="text-sm text-green-800 mt-2">{importResult.message}</p>
            {importResult.skipped && importResult.skipped.length > 0 && (
              <p className="text-xs text-green-700 mt-1">
                Note: {importResult.skipped.length} items were skipped (see details below)
              </p>
            )}
          </div>
        )}

        {/* No Products Imported Case */}
        {!importResult.success && (
          <div className="border border-orange-200 bg-orange-50 rounded-lg p-4">
            <div className="flex items-center space-x-2">
              <FileX className="w-5 h-5 text-orange-600" />
              <h4 className="font-medium text-orange-900">
                {importResult.skipped && importResult.skipped.length > 0 
                  ? "Import Completed - All Items Skipped" 
                  : "Import Failed"
                }
              </h4>
            </div>
            <p className="text-sm text-orange-800 mt-2">
              {importResult.message || importResult.error || 'No products were imported'}
            </p>
            {importResult.skipped && importResult.skipped.length > 0 && (
              <p className="text-xs text-orange-700 mt-1">
                All {importResult.skipped.length} products were skipped due to issues listed below.
              </p>
            )}
          </div>
        )}

        {/* Enhanced Skipped Items Display - Always show if they exist */}
        {importResult.skipped && importResult.skipped.length > 0 && (
          <div className="border border-yellow-200 bg-yellow-50 rounded-lg p-4">
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center space-x-2">
                <Clock className="w-5 h-5 text-yellow-600" />
                <h4 className="font-medium text-yellow-900">
                  Skipped Products ({importResult.skipped.length})
                </h4>
              </div>
              
              {/* Summary of skipped reasons */}
              <div className="text-xs text-yellow-700 bg-yellow-100 px-2 py-1 rounded">
                {(() => {
                  const reasons = importResult.skipped.reduce((acc, item) => {
                    const reason = item.reason.toLowerCase();
                    if (reason.includes('duplicate')) acc.duplicate = (acc.duplicate || 0) + 1;
                    else if (reason.includes('missing')) acc.missing = (acc.missing || 0) + 1;
                    else if (reason.includes('category')) acc.category = (acc.category || 0) + 1;
                    else acc.other = (acc.other || 0) + 1;
                    return acc;
                  }, {});
                  
                  const summaryParts = [];
                  if (reasons.duplicate) summaryParts.push(`${reasons.duplicate} duplicates`);
                  if (reasons.missing) summaryParts.push(`${reasons.missing} missing fields`);
                  if (reasons.category) summaryParts.push(`${reasons.category} category issues`);
                  if (reasons.other) summaryParts.push(`${reasons.other} other issues`);
                  
                  return summaryParts.join(', ');
                })()}
              </div>
            </div>

            {/* Categorized Skipped Items */}
            {(() => {
              const duplicates = importResult.skipped.filter(item => 
                item.reason && item.reason.toLowerCase().includes('duplicate')
              );
              
              const missingFields = importResult.skipped.filter(item => 
                item.reason && item.reason.toLowerCase().includes('missing required fields')
              );
              
              const categoryIssues = importResult.skipped.filter(item => 
                item.reason && item.reason.toLowerCase().includes('category') && 
                item.reason.toLowerCase().includes('not found')
              );
              
              const validationErrors = importResult.skipped.filter(item => 
                item.reason && 
                !item.reason.toLowerCase().includes('duplicate') &&
                !item.reason.toLowerCase().includes('missing required fields') &&
                !(item.reason.toLowerCase().includes('category') && item.reason.toLowerCase().includes('not found'))
              );

              return (
                <div className="space-y-4">
                  {/* Duplicate Products - Most Common Issue */}
                  {duplicates.length > 0 && (
                    <div>
                      <h5 className="text-sm font-medium text-yellow-900 mb-3 flex items-center">
                        <span className="w-2 h-2 bg-yellow-500 rounded-full mr-2"></span>
                        Already Existing Products ({duplicates.length})
                      </h5>
                      <div className="max-h-40 overflow-y-auto space-y-2">
                        {duplicates.map((item, index) => (
                          <div key={`dup-${index}`} className="text-sm bg-white rounded-lg p-3 border border-yellow-300 shadow-sm">
                            <div className="flex justify-between items-start">
                              <div className="flex-1">
                                <p className="font-semibold text-yellow-900 mb-1">
                                  "{item.title || item.subtitle || 'Unknown Product'}"
                                </p>
                                <div className="flex items-center space-x-2 text-xs text-yellow-700">
                                  <span className="bg-yellow-100 px-2 py-0.5 rounded">Row {item.row}</span>
                                  <span>•</span>
                                  <span className="italic">{item.reason}</span>
                                </div>
                              </div>
                              <span className="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-yellow-200 text-yellow-800 ml-3">
                                Already Exists
                              </span>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* Missing Required Fields */}
                  {missingFields.length > 0 && (
                    <div>
                      <h5 className="text-sm font-medium text-red-900 mb-3 flex items-center">
                        <span className="w-2 h-2 bg-red-500 rounded-full mr-2"></span>
                        Missing Required Fields ({missingFields.length})
                      </h5>
                      <div className="max-h-40 overflow-y-auto space-y-2">
                        {missingFields.map((item, index) => (
                          <div key={`missing-${index}`} className="text-sm bg-white rounded-lg p-3 border border-red-300 shadow-sm">
                            <p className="font-semibold text-red-900 mb-1">
                              "{item.title || item.subtitle || 'Unknown Product'}"
                            </p>
                            <div className="flex items-center space-x-2 text-xs text-red-700">
                              <span className="bg-red-100 px-2 py-0.5 rounded">Row {item.row}</span>
                              <span>•</span>
                              <span className="italic">{item.reason}</span>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* Category Issues */}
                  {categoryIssues.length > 0 && (
                    <div>
                      <h5 className="text-sm font-medium text-purple-900 mb-3 flex items-center">
                        <span className="w-2 h-2 bg-purple-500 rounded-full mr-2"></span>
                        Category Issues ({categoryIssues.length})
                      </h5>
                      <div className="max-h-40 overflow-y-auto space-y-2">
                        {categoryIssues.map((item, index) => (
                          <div key={`cat-${index}`} className="text-sm bg-white rounded-lg p-3 border border-purple-300 shadow-sm">
                            <p className="font-semibold text-purple-900 mb-1">
                              "{item.title || item.subtitle || 'Unknown Product'}"
                            </p>
                            <div className="flex items-center space-x-2 text-xs text-purple-700">
                              <span className="bg-purple-100 px-2 py-0.5 rounded">Row {item.row}</span>
                              <span>•</span>
                              <span className="italic">{item.reason}</span>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* Other Validation Errors */}
                  {validationErrors.length > 0 && (
                    <div>
                      <h5 className="text-sm font-medium text-red-900 mb-3 flex items-center">
                        <span className="w-2 h-2 bg-red-500 rounded-full mr-2"></span>
                        Validation Errors ({validationErrors.length})
                      </h5>
                      <div className="max-h-40 overflow-y-auto space-y-2">
                        {validationErrors.map((item, index) => (
                          <div key={`val-${index}`} className="text-sm bg-white rounded-lg p-3 border border-red-300 shadow-sm">
                            <p className="font-semibold text-red-900 mb-1">
                              "{item.title || item.subtitle || 'Unknown Product'}"
                            </p>
                            <div className="flex items-center space-x-2 text-xs text-red-700">
                              <span className="bg-red-100 px-2 py-0.5 rounded">Row {item.row}</span>
                              <span>•</span>
                              <span className="italic">{item.reason}</span>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              );
            })()}

            {/* Quick Action Suggestion */}
            <div className="mt-4 p-3 bg-blue-50 border border-blue-200 rounded-lg">
              <div className="flex items-start space-x-2">
                <Info className="w-4 h-4 text-blue-600 mt-0.5" />
                <div className="text-xs text-blue-800">
                  <p className="font-medium mb-1">Next Steps:</p>
                  <ul className="list-disc list-inside space-y-0.5">
                    {importResult.skipped.some(item => item.reason.toLowerCase().includes('duplicate')) && (
                      <li>Remove or rename duplicate products in your Excel file</li>
                    )}
                    {importResult.skipped.some(item => item.reason.toLowerCase().includes('missing') || 
                      (!item.reason.toLowerCase().includes('duplicate') && !item.reason.toLowerCase().includes('category'))) && (
                      <li>Fix validation errors using the template format</li>
                    )}
                    {importResult.skipped.some(item => item.reason.toLowerCase().includes('category')) && (
                      <li>Create missing categories or use existing category names</li>
                    )}
                    <li>Download the template for reference and try importing again</li>
                  </ul>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    )}
  </>
);

export default BulkImportProductsModal;
