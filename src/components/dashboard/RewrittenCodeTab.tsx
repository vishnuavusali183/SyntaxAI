import { useState } from 'react';
import { Code, Copy, Check, FileCode, Type, BookOpen, Tag, Play } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { useCodeReview } from '@/hooks/useCodeReview';
import { useToast } from '@/hooks/use-toast';

const IMPROVEMENT_ICONS = [
  { icon: Type, label: 'Type Hints' },
  { icon: BookOpen, label: 'Docstrings' },
  { icon: Tag, label: 'Clear Naming' },
  { icon: Play, label: 'Example Usage' },
];

const RewrittenCodeTab = () => {
  const [copied, setCopied] = useState(false);
  const { rewriteResult } = useCodeReview();
  const { toast } = useToast();

  const copyCode = () => {
    if (rewriteResult?.rewrittenCode) {
      navigator.clipboard.writeText(rewriteResult.rewrittenCode);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
      toast({ title: 'Copied to clipboard!' });
    }
  };

  if (!rewriteResult) {
    return (
      <div className="glass-card p-12 text-center">
        <div className="w-16 h-16 mx-auto mb-4 rounded-2xl bg-secondary flex items-center justify-center">
          <FileCode className="w-8 h-8 text-muted-foreground" />
        </div>
        <h3 className="text-lg font-semibold text-foreground mb-2">No Rewritten Code Yet</h3>
        <p className="text-muted-foreground">
          Go to the Code Review tab and click "Fix & Rewrite Code" to generate improved code.
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Code Comparison */}
      <div className="grid lg:grid-cols-2 gap-6">
        {/* Original Code */}
        <div className="glass-card p-6 space-y-4">
          <div className="flex items-center gap-2">
            <Code className="w-5 h-5 text-muted-foreground" />
            <h3 className="font-semibold text-foreground">Original Code</h3>
          </div>
          <div className="code-editor p-4 min-h-[300px] max-h-[400px] overflow-auto">
            <pre className="text-sm text-code-text whitespace-pre-wrap font-mono">
              {rewriteResult.originalCode}
            </pre>
          </div>
        </div>

        {/* Rewritten Code */}
        <div className="glass-card p-6 space-y-4">
            <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <FileCode className="w-5 h-5 text-gray-400" />
              <h3 className="font-semibold text-foreground">Rewritten Code</h3>
            </div>
            <Button variant="outline" size="sm" onClick={copyCode} className="border-border">
              {copied ? (
                <>
                  <Check className="w-4 h-4 mr-2" />
                  Copied!
                </>
              ) : (
                <>
                  <Copy className="w-4 h-4 mr-2" />
                  Copy Code
                </>
              )}
            </Button>
          </div>
          <div className="code-editor p-4 min-h-[300px] max-h-[400px] overflow-auto border-gray-600/30">
            <pre className="text-sm text-code-text whitespace-pre-wrap font-mono">
              {rewriteResult.rewrittenCode}
            </pre>
          </div>
        </div>
      </div>

      {/* Key Improvements */}
      <div className="space-y-4">
        <h3 className="font-semibold text-foreground">Key Improvements</h3>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {rewriteResult.improvements.map((improvement, index) => {
            const IconComponent = IMPROVEMENT_ICONS[index]?.icon || Type;
            return (
              <Card key={index} className="glass-card border-border/50">
                <CardContent className="p-4 flex flex-col items-center text-center gap-2">
                  <div className="w-10 h-10 rounded-lg bg-gray-700/30 flex items-center justify-center border border-gray-700/50">
                    <IconComponent className="w-5 h-5 text-gray-300" />
                  </div>
                  <span className="text-sm font-medium text-foreground">{improvement}</span>
                </CardContent>
              </Card>
            );
          })}
        </div>
      </div>

      {/* Explanation */}
      <div className="glass-card p-6 space-y-4">
        <h3 className="font-semibold text-foreground">Explanation of Changes</h3>
        <div className="prose prose-invert prose-sm max-w-none">
          <div className="text-muted-foreground whitespace-pre-wrap leading-relaxed">
            {rewriteResult.explanation}
          </div>
        </div>
      </div>
    </div>
  );
};

export default RewrittenCodeTab;
