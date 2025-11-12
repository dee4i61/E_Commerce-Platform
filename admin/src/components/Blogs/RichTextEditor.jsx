'use client'
import { useRef, useState, useEffect } from 'react';
import { Bold, Italic, Underline, AlignLeft, AlignCenter, AlignRight, Link, Image, Type, Heading1, ChevronDown } from 'lucide-react';

// Import your image upload service
import { uploadMultipleBlogImages } from '@/services/blogs'; 
import { toast } from '../Tost/Tost';

const RichTextEditor = ({ value, onChange, error, placeholder }) => {
  const editorRef = useRef(null);
  const fileInputRef = useRef(null);
  const [isEditorFocused, setIsEditorFocused] = useState(false);
  const [isUploading, setIsUploading] = useState(false);
  const [isInitialized, setIsInitialized] = useState(false);
  const [showHeadingDropdown, setShowHeadingDropdown] = useState(false);
  const [showFontSizeDropdown, setShowFontSizeDropdown] = useState(false);

  // Initialize editor content only once when component mounts or value changes from external source
  useEffect(() => {
    if (editorRef.current && !isInitialized) {
      editorRef.current.innerHTML = value || "";
      addRemoveButtonsToImages();
      setIsInitialized(true);
    }
  }, [value, isInitialized]);

  // Only update editor content if the value prop changes from an external source
  // and the editor is not currently focused (to avoid interfering with user input)
  useEffect(() => {
    if (editorRef.current && isInitialized && !isEditorFocused) {
      const currentContent = getCleanHTML();
      // Only update if the external value is different from current content
      if (value !== currentContent) {
        // Save cursor position
        const selection = window.getSelection();
        const range = selection.rangeCount > 0 ? selection.getRangeAt(0) : null;
        
        editorRef.current.innerHTML = value || "";
        addRemoveButtonsToImages();
        
        // Restore cursor position if possible
        if (range && editorRef.current.contains(range.startContainer)) {
          try {
            selection.removeAllRanges();
            selection.addRange(range);
          } catch (e) {
            // If restoring cursor fails, just focus the editor
            editorRef.current.focus();
          }
        }
      }
    }
  }, [value, isInitialized, isEditorFocused]);

  // Function to add remove buttons to images (only in editor, not in final HTML)
  const addRemoveButtonsToImages = () => {
    if (!editorRef.current) return;
    
    const images = editorRef.current.querySelectorAll('img:not([data-has-remove-btn])');
    images.forEach((img) => {
      // Mark this image as having a remove button to prevent duplicate buttons
      img.setAttribute('data-has-remove-btn', 'true');
      
      // Check if this image already has a container with remove button
      const existingContainer = img.closest('.image-container');
      if (existingContainer && existingContainer.querySelector('.remove-image-btn')) {
        return; // Already has remove button
      }
      
      // Wrap image in container if not already wrapped
      let container = existingContainer;
      if (!container) {
        container = document.createElement('div');
        container.className = 'image-container';
        container.style.cssText = 'position: relative; display: flex; justify-content: center; margin: 10px 0;';
        
        img.style.cssText = `
          max-width: 100%;
          height: auto;
          width: 350px;
          display: block;
        `;
        
        img.parentNode.insertBefore(container, img);
        container.appendChild(img);
      }
      
      // Add remove button if it doesn't exist
      if (!container.querySelector('.remove-image-btn')) {
        const removeBtn = document.createElement('button');
        removeBtn.className = 'remove-image-btn';
        removeBtn.type = 'button';
        removeBtn.innerHTML = '×';
        removeBtn.style.cssText = `
          position: absolute; 
          top: 5px; 
          right: 5px; 
          background: rgba(255,255,255,0.9); 
          border: none; 
          border-radius: 50%; 
          width: 24px; 
          height: 24px; 
          cursor: pointer; 
          display: flex; 
          align-items: center; 
          justify-content: center; 
          font-size: 12px; 
          color: #666;
          opacity: 0.7;
          transition: opacity 0.2s;
          z-index: 10;
        `;
        removeBtn.title = 'Remove image';
        
        removeBtn.addEventListener('click', (e) => {
          e.preventDefault();
          e.stopPropagation();
          const imageContainer = removeBtn.closest('.image-container');
          if (imageContainer) {
            imageContainer.remove();
            handleEditorChange();
          }
        });
        
        container.appendChild(removeBtn);
      }
    });
  };

  const handleEditorChange = () => {
    if (editorRef.current) {
      // Clean the HTML before passing it to onChange
      const cleanedHTML = getCleanHTML();
      onChange(cleanedHTML);
    }
  };

  // Function to get clean HTML without remove buttons but with proper styling
  const getCleanHTML = () => {
    if (!editorRef.current) return '';
    
    const tempDiv = document.createElement('div');
    tempDiv.innerHTML = editorRef.current.innerHTML;
    
    // Remove all remove buttons
    const removeButtons = tempDiv.querySelectorAll('.remove-image-btn');
    removeButtons.forEach(btn => btn.remove());
    
    // Clean up image containers - preserve structure but remove editor-specific elements
    const imageContainers = tempDiv.querySelectorAll('.image-container');
    imageContainers.forEach(container => {
      const img = container.querySelector('img');
      if (img) {
        // Remove the data attribute used for tracking
        img.removeAttribute('data-has-remove-btn');
        
        // Create a clean image wrapper div with proper styling for display
        const imageWrapper = document.createElement('div');
        imageWrapper.style.cssText = 'text-align: center; margin: 15px 0; display: block;';
        
        // Apply comprehensive styling to the image for proper display
        img.style.cssText = `
          max-width: 100%;
          height: auto;
          width: auto;
          max-height: 400px;
          border-radius: 8px;
          box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
          margin: 0 auto;
          display: block;
        `;
        
        // Replace container with the clean wrapper
        imageWrapper.appendChild(img);
        container.parentNode.insertBefore(imageWrapper, container);
        container.remove();
      }
    });
    
    // Also handle any standalone images that might not be in containers
    const standaloneImages = tempDiv.querySelectorAll('img:not([data-processed])');
    standaloneImages.forEach(img => {
      img.removeAttribute('data-has-remove-btn');
      img.setAttribute('data-processed', 'true');
      
      // If image is not already in a wrapper, create one
      if (!img.parentElement || !img.parentElement.style.textAlign) {
        const imageWrapper = document.createElement('div');
        imageWrapper.style.cssText = 'text-align: center; margin: 15px 0; display: block;';
        
        img.style.cssText = `
          max-width: 100%;
          height: auto;
          width: auto;
          max-height: 400px;
          border-radius: 8px;
          box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
          margin: 0 auto;
          display: block;
        `;
        
        img.parentNode.insertBefore(imageWrapper, img);
        imageWrapper.appendChild(img);
      }
      
      img.removeAttribute('data-processed');
    });
    
    return tempDiv.innerHTML;
  };

  const executeCommand = (command, value = null) => {
    document.execCommand(command, false, value);
    editorRef.current?.focus();
    // Small delay to ensure content is updated before calling handleEditorChange
    setTimeout(() => {
      handleEditorChange();
      addRemoveButtonsToImages();
    }, 10);
  };

  const handleKeyDown = (e) => {
    if (e.key === "Tab") {
      e.preventDefault();
      executeCommand("insertHTML", "    ");
    }
  };

  const insertLink = () => {
    const url = prompt("Enter URL:");
    if (url) {
      executeCommand("createLink", url);
    }
  };

  // New function to handle heading formatting
  const formatHeading = (headingLevel) => {
    if (headingLevel === 'p') {
      executeCommand("formatBlock", "p");
    } else {
      executeCommand("formatBlock", headingLevel);
    }
    setShowHeadingDropdown(false);
  };

  // New function to handle font size
  const changeFontSize = (size) => {
    executeCommand("fontSize", size);
    setShowFontSizeDropdown(false);
  };

  // Get current heading level for display
  const getCurrentHeading = () => {
    const selection = window.getSelection();
    if (selection.rangeCount > 0) {
      let element = selection.getRangeAt(0).startContainer;
      if (element.nodeType === 3) { // Text node
        element = element.parentElement;
      }
      
      while (element && element !== editorRef.current) {
        const tagName = element.tagName?.toLowerCase();
        if (['h1', 'h2', 'h3', 'h4', 'h5', 'h6'].includes(tagName)) {
          return tagName.toUpperCase();
        }
        element = element.parentElement;
      }
    }
    return 'Normal';
  };

  const handleImageUpload = async (event) => {
    const files = Array.from(event.target.files);
    if (files.length === 0) return;

    setIsUploading(true);
    try {
      const result = await uploadMultipleBlogImages({ imageFiles: files });
      
      if (result.images && result.images.length > 0) {
        result.images.forEach((imageUrl, index) => {
          const imageHtml = `
            <div class="image-container" style="position: relative; display: flex; justify-content: center; margin: 10px 0;">
              <img src="${imageUrl}" alt="Uploaded image" style="max-width: 100%; height: auto; width: 350px; border-radius: 4px; box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);" data-image-id="${Date.now()}-${index}" />
            </div>
          `;
          executeCommand("insertHTML", imageHtml);
        });
        
        // Add remove buttons to newly inserted images
        setTimeout(() => {
          addRemoveButtonsToImages();
          handleEditorChange();
        }, 100);
      }
    } catch (error) {
      console.error('Image upload failed:', error);
      toast.error(error.message);
    } finally {
      setIsUploading(false);
      // Reset file input
      if (fileInputRef.current) {
        fileInputRef.current.value = '';
      }
    }
  };

  const openImageDialog = () => {
    fileInputRef.current?.click();
  };

  const handleFocus = () => {
    setIsEditorFocused(true);
  };

  const handleBlur = () => {
    setIsEditorFocused(false);
    // Ensure changes are saved when editor loses focus
    handleEditorChange();
  };

  const handleInput = (e) => {
    // Add small delay to ensure DOM is updated before processing
    setTimeout(() => {
      handleEditorChange();
      addRemoveButtonsToImages();
    }, 10);
  };

  // Close dropdowns when clicking outside
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (!event.target.closest('.dropdown-container')) {
        setShowHeadingDropdown(false);
        setShowFontSizeDropdown(false);
      }
    };

    document.addEventListener('click', handleClickOutside);
    return () => document.removeEventListener('click', handleClickOutside);
  }, []);

  // Cleanup and re-add remove buttons when content changes
  useEffect(() => {
    let timeoutId;
    
    const observer = new MutationObserver(() => {
      // Debounce the mutation observer to avoid excessive calls
      clearTimeout(timeoutId);
      timeoutId = setTimeout(() => {
        addRemoveButtonsToImages();
      }, 50);
    });

    if (editorRef.current && isInitialized) {
      observer.observe(editorRef.current, {
        childList: true,
        subtree: true,
        attributes: false // Don't observe attribute changes to avoid infinite loops
      });
    }

    return () => {
      observer.disconnect();
      clearTimeout(timeoutId);
    };
  }, [isInitialized]);

  const headingOptions = [
    { value: 'p', label: 'Normal Text', style: { fontSize: '16px' } },
    { value: 'h1', label: 'Heading 1', style: { fontSize: '32px', fontWeight: 'bold' } },
    { value: 'h2', label: 'Heading 2', style: { fontSize: '28px', fontWeight: 'bold' } },
    { value: 'h3', label: 'Heading 3', style: { fontSize: '24px', fontWeight: 'bold' } },
    { value: 'h4', label: 'Heading 4', style: { fontSize: '20px', fontWeight: 'bold' } },
    { value: 'h5', label: 'Heading 5', style: { fontSize: '18px', fontWeight: 'bold' } },
    { value: 'h6', label: 'Heading 6', style: { fontSize: '16px', fontWeight: 'bold' } },
  ];

  const fontSizeOptions = [
    { value: '1', label: '10px', size: '10px' },
    { value: '2', label: '13px', size: '13px' },
    { value: '3', label: '16px', size: '16px' },
    { value: '4', label: '18px', size: '18px' },
    { value: '5', label: '24px', size: '24px' },
    { value: '6', label: '32px', size: '32px' },
    { value: '7', label: '48px', size: '48px' },
  ];

  const toolbarButtons = [
    // Heading Dropdown
    {
      component: 'heading-dropdown',
      title: "Headings",
    },
    // Font Size Dropdown
    {
      component: 'font-size-dropdown',
      title: "Font Size",
    },
    { command: "separator" },
    { command: "bold", icon: Bold, title: "Bold (Ctrl+B)" },
    { command: "italic", icon: Italic, title: "Italic (Ctrl+I)" },
    { command: "underline", icon: Underline, title: "Underline (Ctrl+U)" },
    { command: "separator" },
    { command: "justifyLeft", icon: AlignLeft, title: "Align Left" },
    { command: "justifyCenter", icon: AlignCenter, title: "Align Center" },
    { command: "justifyRight", icon: AlignRight, title: "Align Right" },
    { command: "separator" },
    {
      command: "createLink",
      icon: Link,
      title: "Insert Link",
      action: insertLink,
    },
    {
      command: "insertImage",
      icon: Image,
      title: "Insert Image",
      action: openImageDialog,
    },
  ];

  return (
    <div className="border rounded-lg overflow-hidden">
      <div className="flex w-full sticky top-0 z-50 items-center gap-1 p-2 bg-gray-50 border-b flex-wrap">
        {toolbarButtons.map((button, index) => {
          if (button.command === "separator") {
            return <div key={index} className="w-px h-6 bg-gray-300 mx-1" />;
          }
          
          // Heading Dropdown
          if (button.component === 'heading-dropdown') {
            return (
              <div key={index} className="dropdown-container relative">
                <button
                  type="button"
                  onClick={() => {
                    setShowHeadingDropdown(!showHeadingDropdown);
                    setShowFontSizeDropdown(false);
                  }}
                  className="flex items-center gap-1 p-2 rounded hover:bg-gray-200 transition-colors text-sm"
                  title={button.title}
                >
                  <Heading1 className="w-4 h-4 text-gray-600" />
                  <span className="text-xs text-gray-600">{getCurrentHeading()}</span>
                  <ChevronDown className="w-3 h-3 text-gray-600" />
                </button>
                {showHeadingDropdown && (
                  <div className="absolute top-full left-0 mt-1 bg-white border rounded-lg shadow-lg z-50 min-w-[150px]">
                    {headingOptions.map((option) => (
                      <button
                        key={option.value}
                        type="button"
                        onClick={() => formatHeading(option.value)}
                        className="w-full px-3 py-2 text-left hover:bg-gray-100 transition-colors first:rounded-t-lg last:rounded-b-lg"
                        style={option.style}
                      >
                        {option.label}
                      </button>
                    ))}
                  </div>
                )}
              </div>
            );
          }
          
          // Font Size Dropdown
          if (button.component === 'font-size-dropdown') {
            return (
              <div key={index} className="dropdown-container relative">
                <button
                  type="button"
                  onClick={() => {
                    setShowFontSizeDropdown(!showFontSizeDropdown);
                    setShowHeadingDropdown(false);
                  }}
                  className="flex items-center gap-1 p-2 rounded hover:bg-gray-200 transition-colors text-sm"
                  title={button.title}
                >
                  <Type className="w-4 h-4 text-gray-600" />
                  <ChevronDown className="w-3 h-3 text-gray-600" />
                </button>
                {showFontSizeDropdown && (
                  <div className="absolute top-full left-0 mt-1 bg-white border rounded-lg shadow-lg z-50 min-w-[80px]">
                    {fontSizeOptions.map((option) => (
                      <button
                        key={option.value}
                        type="button"
                        onClick={() => changeFontSize(option.value)}
                        className="w-full px-3 py-2 text-left hover:bg-gray-100 transition-colors first:rounded-t-lg last:rounded-b-lg text-sm"
                        style={{ fontSize: option.size }}
                      >
                        {option.label}
                      </button>
                    ))}
                  </div>
                )}
              </div>
            );
          }
          
          // Regular buttons
          const Icon = button.icon;
          return (
            <button
              key={index}
              type="button"
              onClick={() => button.action ? button.action() : executeCommand(button.command)}
              className="p-2 rounded hover:bg-gray-200 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
              title={button.title}
              disabled={button.command === "insertImage" && isUploading}
            >
              <Icon className="w-4 h-4 text-gray-600" />
            </button>
          );
        })}
        {isUploading && (
          <div className="ml-2 text-sm text-blue-600">
            Uploading...
          </div>
        )}
      </div>
      
      {/* Hidden file input */}
      <input
        ref={fileInputRef}
        type="file"
        accept="image/*"
        multiple
        onChange={handleImageUpload}
        style={{ display: 'none' }}
      />

      <div
        ref={editorRef}
        contentEditable
        onInput={handleInput}
        onFocus={handleFocus}
        onBlur={handleBlur}
        onKeyDown={handleKeyDown}
        className="h-[400px] overflow-scroll p-4 outline-none prose prose-sm max-w-none"
        style={{
          wordWrap: "break-word",
          overflowWrap: "break-word",
        }}
        suppressContentEditableWarning={true}
        data-placeholder={placeholder}
      />
      
      {error && (
        <div className="p-2 text-sm text-red-600 bg-red-50 border-t">
          {error}
        </div>
      )}
      
      <style jsx>{`
        [contenteditable]:empty:before {
          content: attr(data-placeholder);
          color: #9ca3af;
          pointer-events: none;
        }
        
        .image-container:hover .remove-image-btn {
          opacity: 1;
        }
        
        .remove-image-btn {
          opacity: 0.7;
          transition: opacity 0.2s;
        }
        
        .remove-image-btn:hover {
          background: rgba(239, 68, 68, 0.1) !important;
          color: #dc2626 !important;
        }
        
        /* Custom heading styles in editor */
        [contenteditable] h1 { font-size: 2rem; font-weight: bold; margin: 0.5em 0; }
        [contenteditable] h2 { font-size: 1.75rem; font-weight: bold; margin: 0.5em 0; }
        [contenteditable] h3 { font-size: 1.5rem; font-weight: bold; margin: 0.5em 0; }
        [contenteditable] h4 { font-size: 1.25rem; font-weight: bold; margin: 0.5em 0; }
        [contenteditable] h5 { font-size: 1.125rem; font-weight: bold; margin: 0.5em 0; }
        [contenteditable] h6 { font-size: 1rem; font-weight: bold; margin: 0.5em 0; }
      `}</style>
    </div>
  );
};

export default RichTextEditor;