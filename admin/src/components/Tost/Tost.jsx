'use client'

import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';

// Simple global toast state manager
let toastManager = {
  listeners: [],
  addToast: (toast) => {
    toastManager.listeners.forEach(listener => listener(toast));
  },
  subscribe: (listener) => {
    toastManager.listeners.push(listener);
    return () => {
      toastManager.listeners = toastManager.listeners.filter(l => l !== listener);
    };
  }
};

// Toast functions that can be imported anywhere
export const toast = {
  success: (message, duration = 3000) => {
    toastManager.addToast({ type: 'success', message, duration });
  },
  error: (message, duration = 3000) => {
    toastManager.addToast({ type: 'error', message, duration });
  },
  warning: (message, duration = 3000) => {
    toastManager.addToast({ type: 'warning', message, duration });
  },
  info: (message, duration = 3000) => {
    toastManager.addToast({ type: 'info', message, duration });
  }
};

// Toast container component
const ToastContainer = () => {
  const [toasts, setToasts] = useState([]);

  useEffect(() => {
    const unsubscribe = toastManager.subscribe((toast) => {
      const id = Date.now();
      const newToast = { ...toast, id };
      setToasts(prev => [...prev, newToast]);
      
      // Auto remove toast after duration
      if (toast.duration > 0) {
        setTimeout(() => {
          setToasts(prev => prev.filter(t => t.id !== id));
        }, toast.duration);
      }
    });
    
    return unsubscribe;
  }, []);

  const removeToast = (id) => {
    setToasts(prev => prev.filter(toast => toast.id !== id));
  };

  // Toast config for different types
  const toastConfig = {
    success: {
      iconBg: 'text-green-500 bg-green-100 dark:bg-green-800 dark:text-green-200',
      icon: (
        <svg className="w-5 h-5" aria-hidden="true" xmlns="http://www.w3.org/2000/svg" fill="currentColor" viewBox="0 0 20 20">
          <path d="M10 .5a9.5 9.5 0 1 0 9.5 9.5A9.51 9.51 0 0 0 10 .5Zm3.707 8.207-4 4a1 1 0 0 1-1.414 0l-2-2a1 1 0 0 1 1.414-1.414L9 10.586l3.293-3.293a1 1 0 0 1 1.414 1.414Z"/>
        </svg>
      )
    },
    error: {
      iconBg: 'text-red-500 bg-red-100 dark:bg-red-800 dark:text-red-200',
      icon: (
        <svg className="w-5 h-5" aria-hidden="true" xmlns="http://www.w3.org/2000/svg" fill="currentColor" viewBox="0 0 20 20">
          <path d="M10 .5a9.5 9.5 0 1 0 9.5 9.5A9.51 9.51 0 0 0 10 .5Zm3.707 11.793a1 1 0 1 1-1.414 1.414L10 11.414l-2.293 2.293a1 1 0 0 1-1.414-1.414L8.586 10 6.293 7.707a1 1 0 0 1 1.414-1.414L10 8.586l2.293-2.293a1 1 0 0 1 1.414 1.414L11.414 10l2.293 2.293Z"/>
        </svg>
      )
    },
    warning: {
      iconBg: 'text-orange-500 bg-orange-100 dark:bg-orange-700 dark:text-orange-200',
      icon: (
        <svg className="w-5 h-5" aria-hidden="true" xmlns="http://www.w3.org/2000/svg" fill="currentColor" viewBox="0 0 20 20">
          <path d="M10 .5a9.5 9.5 0 1 0 9.5 9.5A9.51 9.51 0 0 0 10 .5ZM10 15a1 1 0 1 1 0-2 1 1 0 0 1 0 2Zm1-4a1 1 0 0 1-2 0V6a1 1 0 0 1 2 0v5Z"/>
        </svg>
      )
    },
    info: {
      iconBg: 'text-blue-500 bg-blue-100 dark:bg-blue-800 dark:text-blue-200',
      icon: (
        <svg className="w-5 h-5" aria-hidden="true" xmlns="http://www.w3.org/2000/svg" fill="currentColor" viewBox="0 0 20 20">
          <path d="M10 .5a9.5 9.5 0 1 0 9.5 9.5A9.51 9.51 0 0 0 10 .5ZM10 15a1 1 0 1 1 0-2 1 1 0 0 1 0 2Zm1-4a1 1 0 0 1-2 0V6a1 1 0 0 1 2 0v5Z"/>
        </svg>
      )
    }
  };

  return (
    <div className="fixed top-4 right-4  flex flex-col gap-3 z-50 " style={{zIndex: 1000}}>
      <AnimatePresence>
        {toasts.map((toast) => {
          const config = toastConfig[toast.type] || toastConfig.info;
          
          return (
            <motion.div
              key={toast.id}
              initial={{ opacity: 0, x: 50 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: 50 }}
              transition={{ duration: 0.3 }}
              className="flex items-center w-full max-w-xs p-4 text-gray-500 bg-white rounded-lg shadow-sm dark:text-gray-400 dark:bg-gray-800"
              role="alert"
            >
              <div className={`inline-flex items-center justify-center shrink-0 w-8 h-8 rounded-lg ${config.iconBg}`}>
                {config.icon}
              </div>
              <div className="ms-3 text-sm font-normal">{toast.message}</div>
              <button 
                type="button" 
                className="ms-auto -mx-1.5 -my-1.5 bg-white text-gray-400 hover:text-gray-900 rounded-lg focus:ring-2 focus:ring-gray-300 p-1.5 hover:bg-gray-100 inline-flex items-center justify-center h-8 w-8 dark:text-gray-500 dark:hover:text-white dark:bg-gray-800 dark:hover:bg-gray-700" 
                onClick={() => removeToast(toast.id)}
              >
                <span className="sr-only">Close</span>
                <svg className="w-3 h-3" aria-hidden="true" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 14 14">
                  <path stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="m1 1 6 6m0 0 6 6M7 7l6-6M7 7l-6 6"/>
                </svg>
              </button>
            </motion.div>
          );
        })}
      </AnimatePresence>
    </div>
  );
};

export default ToastContainer;