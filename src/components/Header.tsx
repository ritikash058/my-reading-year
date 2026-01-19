import { Library } from 'lucide-react';

export function Header() {
  return (
    <header className="sticky top-0 z-50 bg-background/80 backdrop-blur-md border-b border-border">
      <div className="container max-w-2xl mx-auto px-4 py-4">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-lg gradient-warm flex items-center justify-center shadow-book">
            <Library className="w-5 h-5 text-primary-foreground" />
          </div>
          <div>
            <h1 className="font-display text-xl font-bold text-foreground">
              Reading Journal
            </h1>
            <p className="text-xs text-muted-foreground">
              Track your literary journey
            </p>
          </div>
        </div>
      </div>
    </header>
  );
}
