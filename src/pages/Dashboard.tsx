import { useState } from 'react';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Code, FileCode, HelpCircle } from 'lucide-react';
import Header from '@/components/dashboard/Header';
import CodeReviewTab from '@/components/dashboard/CodeReviewTab';
import RewrittenCodeTab from '@/components/dashboard/RewrittenCodeTab';
import HowItWorksTab from '@/components/dashboard/HowItWorksTab';

const Dashboard = () => {
  const [activeTab, setActiveTab] = useState('review');

  const handleRewriteReady = () => {
    setActiveTab('rewritten');
  };

  return (
    <div className="min-h-screen bg-background">
      <Header />

      {/* Hero Section */}
      <div className="py-8 md:py-12 text-center px-4">
        <h1 className="text-3xl md:text-4xl lg:text-5xl font-bold gradient-text mb-4">
          Intelligent Code Review & Rewrite
        </h1>
        <p className="text-muted-foreground max-w-2xl mx-auto">
          Analyze your code for bugs, performance issues, security vulnerabilities, and best practices. 
          Get AI-powered suggestions and automatic code improvements.
        </p>
      </div>

      {/* Main Content */}
      <div className="container mx-auto px-4 pb-12">
        <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-6">
          <div className="flex justify-center">
            <TabsList className="bg-secondary/50 border border-border">
              <TabsTrigger value="review" className="gap-2 data-[state=active]:bg-primary data-[state=active]:text-primary-foreground">
                <Code className="w-4 h-4" />
                Code Review
              </TabsTrigger>
              <TabsTrigger value="rewritten" className="gap-2 data-[state=active]:bg-primary data-[state=active]:text-primary-foreground">
                <FileCode className="w-4 h-4" />
                Rewritten Code
              </TabsTrigger>
              <TabsTrigger value="howItWorks" className="gap-2 data-[state=active]:bg-primary data-[state=active]:text-primary-foreground">
                <HelpCircle className="w-4 h-4" />
                How It Works
              </TabsTrigger>
            </TabsList>
          </div>

          <TabsContent value="review" className="mt-6">
            <CodeReviewTab onRewriteReady={handleRewriteReady} />
          </TabsContent>

          <TabsContent value="rewritten" className="mt-6">
            <RewrittenCodeTab />
          </TabsContent>

          <TabsContent value="howItWorks" className="mt-6">
            <HowItWorksTab />
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
};

export default Dashboard;
