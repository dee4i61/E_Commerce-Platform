import { Star, X } from "lucide-react";
import { useState } from "react";

// Modal Component for Full Message View
export const MessageModal = ({ isOpen, onClose, testimonial }) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black/50 bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-lg shadow-xl max-w-2xl w-full max-h-[80vh] overflow-hidden">
        <div className="flex items-center justify-between p-4 border-b border-gray-200">
          <h3 className="text-lg font-semibold text-gray-900">Full Message</h3>
          <button
            onClick={onClose}
            className="text-gray-400 hover:text-gray-600 p-1 rounded-full hover:bg-gray-100"
          >
            <X className="w-5 h-5" />
          </button>
        </div>
        <div className="p-6 overflow-y-auto">
          <div className="mb-4">
            <h4 className="font-semibold text-gray-900">{testimonial?.name}</h4>
            <p className="text-sm text-blue-600">{testimonial?.designation}</p>
            <div className="flex items-center gap-1 mt-1">
              <Star className="w-4 h-4 text-amber-400 fill-amber-400" />
              <span className="text-sm font-semibold">{testimonial?.rating}/5</span>
            </div>
          </div>
          <div className="prose prose-sm max-w-none">
            <p className="text-gray-700 leading-relaxed whitespace-pre-wrap">
              {testimonial?.message}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};




export const ExpandableMessage = ({ message, maxLength = 150 }) => {
  const [isExpanded, setIsExpanded] = useState(false);
  const shouldTruncate = message.length > maxLength;
  
  if (!shouldTruncate) {
    return <span className="text-gray-600">{message}</span>;
  }

  return (
    <div className="text-gray-600">
      <span>
        {isExpanded ? message : `${message.substring(0, maxLength)}...`}
      </span>
      <button
        onClick={() => setIsExpanded(!isExpanded)}
        className="ml-2 text-blue-600 hover:text-blue-800 text-sm font-medium underline"
      >
        {isExpanded ? 'Show less' : 'Show more'}
      </button>
    </div>
  );
};