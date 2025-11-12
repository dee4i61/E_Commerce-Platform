import { motion } from 'framer-motion';

export default function LoadingSpinner() {
  return (
    <div className="flex justify-center items-center py-12">
      <motion.div
        animate={{ rotate: 360 }}
        transition={{ duration: 1, repeat: Infinity, ease: "linear" }}
        className="w-8 h-8 border-4 border-blue-200 border-t-blue-600 rounded-full"
      />
      <span className="ml-3 text-gray-600">Loading...</span>
    </div>
  );
}
