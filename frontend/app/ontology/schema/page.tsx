"use client";

import { useState, useEffect, useCallback } from "react";
import { Sidebar } from "@/components/platform/sidebar";
import { Header } from "@/components/platform/header";
import { DigitalRain } from "@/components/platform/digital-rain";
import { SchemaEditor } from "@/components/schema/schema-editor";
import { DEFAULT_SCHEMA, type OntologySchema } from "@/lib/schema-types";
import { Database, Sparkles } from "lucide-react";

// Local storage key for schema
const SCHEMA_STORAGE_KEY = "ontology-schema";

export default function SchemaPage() {
  const [schema, setSchema] = useState<OntologySchema>(DEFAULT_SCHEMA);
  const [originalSchema, setOriginalSchema] = useState<OntologySchema>(DEFAULT_SCHEMA);
  const [isSaving, setIsSaving] = useState(false);
  const [isLoaded, setIsLoaded] = useState(false);

  // Load schema from local storage on mount
  useEffect(() => {
    const stored = localStorage.getItem(SCHEMA_STORAGE_KEY);
    if (stored) {
      try {
        const parsed = JSON.parse(stored);
        setSchema(parsed);
        setOriginalSchema(parsed);
      } catch (error) {
        console.error("Failed to load schema from storage:", error);
      }
    }
    setIsLoaded(true);
  }, []);

  // Check if schema has changed
  const hasChanges = JSON.stringify(schema) !== JSON.stringify(originalSchema);

  // Save handler
  const handleSave = useCallback(async () => {
    setIsSaving(true);
    
    try {
      // Save to local storage for now
      // Later this will be an API call
      const schemaToSave = {
        ...schema,
        updatedAt: new Date().toISOString(),
      };
      
      localStorage.setItem(SCHEMA_STORAGE_KEY, JSON.stringify(schemaToSave));
      setOriginalSchema(schemaToSave);
      setSchema(schemaToSave);
      
      // Simulate API delay
      await new Promise((resolve) => setTimeout(resolve, 500));
      
      console.log("Schema saved:", schemaToSave);
    } catch (error) {
      console.error("Failed to save schema:", error);
    } finally {
      setIsSaving(false);
    }
  }, [schema]);

  // Reset handler
  const handleReset = useCallback(() => {
    setSchema(originalSchema);
  }, [originalSchema]);

  // Reset to defaults handler
  const handleResetToDefaults = useCallback(() => {
    setSchema(DEFAULT_SCHEMA);
    setOriginalSchema(DEFAULT_SCHEMA);
    localStorage.removeItem(SCHEMA_STORAGE_KEY);
  }, []);

  if (!isLoaded) {
    return (
      <div className="min-h-screen bg-background relative">
        <Sidebar />
        <main className="pl-60 relative z-10">
          <Header title="Schema Editor" subtitle="Loading..." />
          <div className="p-6 flex items-center justify-center h-[calc(100vh-8rem)]">
            <div className="text-muted-foreground">Loading schema...</div>
          </div>
        </main>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background relative">
      <div className="dark:block hidden">
        <DigitalRain />
      </div>
      
      <Sidebar />

      <main className="pl-60 relative z-10">
        <Header
          title="Schema Editor"
          subtitle="Define your ontology structure"
        />

        <div className="p-6 max-w-[1400px]">
          {/* Info Banner */}
          <div className="glass-elevated rounded-2xl p-5 mb-6 relative overflow-hidden">
            <div className="absolute top-0 right-0 w-1/3 h-px bg-gradient-to-l from-primary/40 to-transparent" />
            
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-4">
                <div className="w-10 h-10 rounded-lg glass-panel border-glow flex items-center justify-center">
                  <Database className="w-5 h-5 text-primary" />
                </div>
                <div>
                  <h2 className="text-base font-semibold text-foreground flex items-center gap-2">
                    Ontology Schema Definition
                    <Sparkles className="w-3.5 h-3.5 text-primary opacity-70" />
                  </h2>
                  <p className="text-xs text-muted-foreground mt-0.5">
                    Define node types, relationships, patterns, and checkpoint methods for your internal control ontology
                  </p>
                </div>
              </div>
              
              <div className="flex items-center gap-3">
                <div className="px-3 py-1.5 rounded-full glass-panel text-xs font-medium text-muted-foreground">
                  {schema.nodeTypes.length} Node Types
                </div>
                <div className="px-3 py-1.5 rounded-full glass-panel text-xs font-medium text-muted-foreground">
                  {schema.patterns.length} Patterns
                </div>
              </div>
            </div>
          </div>

          {/* Schema Editor */}
          <SchemaEditor
            schema={schema}
            onChange={setSchema}
            onSave={handleSave}
            onReset={handleReset}
            isSaving={isSaving}
            hasChanges={hasChanges}
          />
        </div>
      </main>
    </div>
  );
}
