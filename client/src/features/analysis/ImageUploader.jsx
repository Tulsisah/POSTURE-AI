import { useCallback } from "react";
import { useDropzone } from "react-dropzone";

export default function ImageUploader({ onImageSelect }) {
  const onDrop = useCallback(
    (acceptedFiles) => {
      if (acceptedFiles?.length > 0) {
        onImageSelect(acceptedFiles[0]);
      }
    },
    [onImageSelect],
  );

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: { "image/*": [".jpeg", ".jpg", ".png"] },
    maxFiles: 1,
  });

  return (
    <div
      {...getRootProps()}
      className={`border-2 border-dashed rounded-xl p-10 text-center cursor-pointer transition-colors ${
        isDragActive
          ? "border-blue-500 bg-blue-50"
          : "border-gray-300 hover:border-blue-400"
      }`}
    >
      <input {...getInputProps()} />
      <div className="flex flex-col items-center justify-center space-y-4">
        <svg
          className="w-12 h-12 text-gray-400"
          fill="none"
          stroke="currentColor"
          viewBox="0 0 24 24"
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth="2"
            d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-8l-4-4m0 0L8 8m4-4v12"
          />
        </svg>
        {isDragActive ? (
          <p className="text-blue-500 font-semibold">Drop the image here...</p>
        ) : (
          <div>
            <p className="text-gray-700 font-medium">
              Drag & drop a side-profile image
            </p>
            <p className="text-sm text-gray-500 mt-1">
              or click to select files (JPG, PNG)
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
