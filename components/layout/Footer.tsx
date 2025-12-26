'use client';

export function Footer() {
  return (
    <footer className="mt-auto border-t border-neon-cyan bg-black">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="flex flex-col md:flex-row justify-between items-center gap-4">
          <div className="text-gray-400 text-sm">
            © {new Date().getFullYear()} 我的个人网站. 保留所有权利.
          </div>
          
          <div className="flex items-center space-x-6">
            <a
              href="https://github.com"
              target="_blank"
              rel="noopener noreferrer"
              className="text-gray-400 hover:text-neon-pink transition-colors"
            >
              GitHub
            </a>
            <a
              href="https://twitter.com"
              target="_blank"
              rel="noopener noreferrer"
              className="text-gray-400 hover:text-neon-cyan transition-colors"
            >
              Twitter
            </a>
            <a
              href="mailto:contact@example.com"
              className="text-gray-400 hover:text-neon-lime transition-colors"
            >
              Email
            </a>
          </div>
        </div>
      </div>
      
      {/* 扫描线效果 */}
      <div className="scanlines absolute inset-0 pointer-events-none" />
    </footer>
  );
}
