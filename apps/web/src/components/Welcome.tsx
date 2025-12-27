'use client';

import { ApiResponse } from '@azctea/shared';

interface WelcomeProps {
  message: string;
}

export function Welcome({ message }: WelcomeProps) {
  // 演示使用共享类型
  const response: ApiResponse<string> = {
    success: true,
    data: message
  };

  return (
    <div className="p-4 border rounded-lg bg-white shadow-sm">
      <h3 className="text-lg font-semibold mb-2">欢迎组件</h3>
      <p className="text-gray-600">
        {response.success && response.data ? response.data : '加载中...'}
      </p>
    </div>
  );
}
