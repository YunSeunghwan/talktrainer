'use client';

import { useAppStore } from '@/lib/store';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Settings2, MessageCircle, UserCircle } from 'lucide-react';
import Link from 'next/link';

export default function Home() {
  const { name, age, job, mbti, egenTeto } = useAppStore();

  return (
    <div className="flex min-h-screen flex-col items-center justify-center p-4 gap-8">
      <div className="text-center space-y-2">
        <h1 className="text-4xl font-bold tracking-tight">Talk Trainer AI</h1>
        <p className="text-muted-foreground">Master social skills with your personal AI coach.</p>
      </div>

      <div className="grid gap-4 w-full max-w-md">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Current Partner</CardTitle>
            <UserCircle className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{name}</div>
            <p className="text-xs text-muted-foreground">
              {age}yo / {job} / {mbti} / {egenTeto}
            </p>
            <div className="mt-4">
              <Link href="/persona">
                <Button variant="outline" className="w-full">
                  <Settings2 className="mr-2 h-4 w-4" /> Customize Persona
                </Button>
              </Link>
            </div>
          </CardContent>
        </Card>

        <Link href="/chat">
          <Button size="lg" className="w-full h-14 text-lg">
            <MessageCircle className="mr-2 h-6 w-6" /> Start Training
          </Button>
        </Link>
      </div>
    </div>
  );
}
