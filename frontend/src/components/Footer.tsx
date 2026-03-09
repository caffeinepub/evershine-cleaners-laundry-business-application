import { Heart } from 'lucide-react';

export default function Footer() {
  return (
    <footer className="border-t border-sky-100 bg-white py-8">
      <div className="container mx-auto px-4">
        <div className="flex flex-col items-center justify-center gap-4 text-center">
          <div className="flex items-center gap-2 text-sm text-gray-600">
            <span>© 2025. Built with</span>
            <Heart className="h-4 w-4 fill-red-500 text-red-500" />
            <span>using</span>
            <a
              href="https://caffeine.ai"
              target="_blank"
              rel="noopener noreferrer"
              className="font-medium text-sky-600 hover:text-sky-700"
            >
              caffeine.ai
            </a>
          </div>
          <p className="text-xs text-gray-500">Professional laundry services delivered to your doorstep</p>
        </div>
      </div>
    </footer>
  );
}
