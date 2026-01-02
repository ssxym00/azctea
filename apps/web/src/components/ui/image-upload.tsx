'use client';

import React, { useState, useRef } from 'react';
import { Upload, X } from 'lucide-react';
import { uploadCategoryCover, uploadCategoryIcon } from '@/lib/api-client';

interface ImageUploadProps {
  type: 'cover' | 'icon';
  value: string[];
  onChange: (urls: string[]) => void;
  maxFiles?: number;
  className?: string;
}

export function ImageUpload({ type, value, onChange, maxFiles = 1, className = '' }: ImageUploadProps) {
  const [isUploading, setIsUploading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileSelect = async (files: FileList | null) => {
    if (!files || files.length === 0) return;

    const file = files[0];
    if (!file.type.startsWith('image/')) {
      setError('请选择图片文件');
      return;
    }

    if (file.size > 10 * 1024 * 1024) { // 10MB limit
      setError('文件大小不能超过 10MB');
      return;
    }

    setIsUploading(true);
    setError(null);

    try {
      let url: string | null = null;

      if (type === 'cover') {
        url = await uploadCategoryCover(file);
      } else if (type === 'icon') {
        url = await uploadCategoryIcon(file);
      }

      if (url) {
        onChange([url]);
        setError(null);
      } else {
        setError('上传失败，请重试');
      }
    } catch (err) {
      console.error('Upload error:', err);
      setError('上传过程中发生错误');
    } finally {
      setIsUploading(false);
    }
  };

  const handleClick = () => {
    fileInputRef.current?.click();
  };

  const handleRemove = (e: React.MouseEvent) => {
    e.stopPropagation();
    onChange([]);
    setError(null);
  };

  return (
    <div className={className}>
      <input
        ref={fileInputRef}
        type="file"
        accept="image/*"
        onChange={(e) => handleFileSelect(e.target.files)}
        className="hidden"
      />

      <div
        onClick={handleClick}
        className={`
          relative border-2 border-dashed rounded-lg cursor-pointer transition-all
          ${value.length > 0 ? 'border-green-300 bg-green-50' : 'border-slate-300 hover:border-slate-400 bg-slate-50 hover:bg-slate-100'}
          ${isUploading ? 'opacity-50 cursor-not-allowed' : ''}
        `}
      >
        {value.length > 0 ? (
          <div className="relative">
            <img
              src={value[0]}
              alt="Upload preview"
              className="w-full h-full object-cover rounded-lg"
            />
            <div className="absolute inset-0 bg-black bg-opacity-0 hover:bg-opacity-30 transition-all rounded-lg flex items-center justify-center">
              <div className="opacity-0 hover:opacity-100 transition-opacity flex gap-2">
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    handleClick();
                  }}
                  className="bg-white p-2 rounded-full shadow-lg hover:bg-gray-100"
                  title="更换图片"
                >
                  <Upload className="w-4 h-4 text-gray-700" />
                </button>
                <button
                  onClick={handleRemove}
                  className="bg-white p-2 rounded-full shadow-lg hover:bg-red-100"
                  title="移除图片"
                >
                  <X className="w-4 h-4 text-red-600" />
                </button>
              </div>
            </div>
          </div>
        ) : (
          <div className="flex flex-col items-center justify-center py-8 px-4">
            <Upload className="w-8 h-8 text-slate-400 mb-2" />
            <p className="text-sm text-slate-600 font-medium">
              {isUploading ? '上传中...' : '点击上传图片'}
            </p>
            <p className="text-xs text-slate-400 mt-1">
              支持 JPG, PNG, WebP 格式
            </p>
          </div>
        )}
      </div>

      {error && (
        <p className="text-xs text-red-600 mt-2">{error}</p>
      )}
    </div>
  );
}
