'use client';

import { useAppStore } from '@/lib/store';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Select } from '@/components/ui/select';
import { Slider } from '@/components/ui/slider';
import { ArrowLeft, Save } from 'lucide-react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';

export default function PersonaPage() {
    const router = useRouter();
    const store = useAppStore();

    // Local state handling (could just use store directly but forms often need validation)
    const handleChange = (key: string, value: any) => {
        store.setPersona({ [key]: value });
    };

    const egenTetoOptions = [
        { value: 'egen-female', label: 'Egen-Female (Warm/Sensitive)' },
        { value: 'teto-female', label: 'Teto-Female (Direct/Logical)' },
        { value: 'egen-male', label: 'Egen-Male (Soft/Artistic)' },
        { value: 'teto-male', label: 'Teto-Male (Decisive/Stoic)' },
    ];

    return (
        <div className="min-h-screen bg-muted/50 p-4 md:p-8 flex justify-center">
            <Card className="w-full max-w-2xl h-fit">
                <CardHeader>
                    <div className="flex items-center gap-4">
                        <Link href="/">
                            <Button variant="ghost" size="icon">
                                <ArrowLeft className="h-4 w-4" />
                            </Button>
                        </Link>
                        <div>
                            <CardTitle>Partner Persona</CardTitle>
                            <CardDescription>Design your ideal conversation partner.</CardDescription>
                        </div>
                    </div>
                </CardHeader>
                <CardContent className="space-y-6">
                    {/* Basic Info */}
                    <div className="grid grid-cols-2 gap-4">
                        <div className="space-y-2">
                            <label className="text-sm font-medium">Name</label>
                            <Input
                                value={store.name}
                                onChange={(e) => handleChange('name', e.target.value)}
                            />
                        </div>
                        <div className="space-y-2">
                            <label className="text-sm font-medium">Age</label>
                            <Input
                                type="number"
                                value={store.age}
                                onChange={(e) => handleChange('age', parseInt(e.target.value))}
                            />
                        </div>
                        <div className="space-y-2">
                            <label className="text-sm font-medium">Gender</label>
                            <Select
                                value={store.gender}
                                onChange={(e) => handleChange('gender', e.target.value)}
                            >
                                <option value="female">Female</option>
                                <option value="male">Male</option>
                            </Select>
                        </div>
                        <div className="space-y-2">
                            <label className="text-sm font-medium">Job</label>
                            <Input
                                value={store.job}
                                onChange={(e) => handleChange('job', e.target.value)}
                            />
                        </div>
                    </div>

                    {/* Psychology */}
                    <div className="space-y-4 pt-4 border-t">
                        <h3 className="font-semibold text-lg">Psychological Profile</h3>

                        <div className="grid grid-cols-2 gap-4">
                            <div className="space-y-2">
                                <label className="text-sm font-medium">MBTI Type</label>
                                <Select
                                    value={store.mbti}
                                    onChange={(e) => handleChange('mbti', e.target.value)}
                                >
                                    {/* Shortened list for MVP */}
                                    <option value="INFP">INFP (Healer)</option>
                                    <option value="ENFP">ENFP (Campaigner)</option>
                                    <option value="INTJ">INTJ (Architect)</option>
                                    <option value="ENTJ">ENTJ (Commander)</option>
                                    <option value="ISTJ">ISTJ (Logistician)</option>
                                    <option value="ESFP">ESFP (Entertainer)</option>
                                    {/* Add more as needed */}
                                </Select>
                            </div>

                            <div className="space-y-2">
                                <label className="text-sm font-medium text-primary">Egen/Teto Type</label>
                                <Select
                                    value={store.egenTeto}
                                    onChange={(e) => handleChange('egenTeto', e.target.value)}
                                    className="border-primary/50"
                                >
                                    {egenTetoOptions.map(opt => (
                                        <option key={opt.value} value={opt.value}>{opt.label}</option>
                                    ))}
                                </Select>
                            </div>
                        </div>

                        <div className="space-y-3 pt-2">
                            <div className="flex justify-between">
                                <label className="text-sm font-medium">Openness to Experience</label>
                                <span className="text-xs text-muted-foreground">{store.big5Openness}/10</span>
                            </div>
                            <Slider
                                min={1} max={10}
                                value={store.big5Openness}
                                onChange={(e) => handleChange('big5Openness', parseInt(e.target.value))}
                            />
                            <p className="text-xs text-muted-foreground">
                                Higher values mean more willing to try new things and discuss abstract concepts.
                            </p>
                        </div>
                    </div>

                    <div className="pt-4 flex justify-end">
                        <Button onClick={() => router.push('/')} className="w-full md:w-auto">
                            <Save className="mr-2 h-4 w-4" /> Save & Return
                        </Button>
                    </div>
                </CardContent>
            </Card>
        </div>
    );
}
