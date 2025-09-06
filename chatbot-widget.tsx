
"use client";

import { useState, useRef, useEffect, ElementRef, useCallback } from "react";
import "regenerator-runtime/runtime";
import SpeechRecognition, { useSpeechRecognition } from "react-speech-recognition";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { ScrollArea } from "@/components/ui/scroll-area";
import { MessageSquare, Mic, StopCircle, X, Loader2, Bot, Languages } from "lucide-react";
import { getChatbotResponse } from "@/app/services/chatbot-service";
import { AlertSeverity } from "@/lib/types";
import { useToast } from "@/hooks/use-toast";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
  DropdownMenuLabel,
  DropdownMenuSeparator,
} from "@/components/ui/dropdown-menu"
import { useTranslations } from "@/hooks/use-translations";


type Message = {
    role: 'user' | 'model';
    text: string;
    severity?: AlertSeverity | 'None';
};

const severityConfig: Record<AlertSeverity, { badgeVariant: "destructive" | "secondary" | "default" }> = {
    High: { badgeVariant: 'destructive' },
    Medium: { badgeVariant: 'secondary' },
    Low: { badgeVariant: 'default' },
};

const locales = [
    { code: "en-US", name: "English" },
    { code: "ta-IN", name: "தமிழ்" },
    { code: "hi-IN", name: "हिंदी" },
];

export function ChatbotWidget() {
    const t = useTranslations();
    const [isOpen, setIsOpen] = useState(false);
    const [messages, setMessages] = useState<Message[]>([]);
    const [input, setInput] = useState("");
    const [loading, setLoading] = useState(false);
    const [selectedLang, setSelectedLang] = useState('en-US');
    const scrollAreaRef = useRef<ElementRef<"div">>(null);
    const { toast } = useToast();

    const {
        transcript,
        listening,
        resetTranscript,
        browserSupportsSpeechRecognition
    } = useSpeechRecognition();

    useEffect(() => {
        if (transcript) {
            setInput(transcript);
        }
    }, [transcript]);

    useEffect(() => {
        if (scrollAreaRef.current) {
            scrollAreaRef.current.scrollTo({ top: scrollAreaRef.current.scrollHeight, behavior: 'smooth' });
        }
    }, [messages]);


    const handleToggle = () => {
        setIsOpen(prevState => !prevState);
    };
    
    const handleVoiceRecording = () => {
        if (listening) {
            SpeechRecognition.stopListening();
        } else {
            resetTranscript();
            SpeechRecognition.startListening({ continuous: false, language: selectedLang });
        }
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!input.trim() || loading) return;

        const userMessage: Message = { role: 'user', text: input };
        setMessages(prev => [...prev, userMessage]);
        
        const conversationHistory = [...messages, userMessage];

        setInput("");
        resetTranscript();
        setLoading(true);

        try {
            const response = await getChatbotResponse({ 
                query: userMessage.text, 
                conversationHistory, 
                language: selectedLang 
            });

            const botMessage: Message = {
                role: 'model',
                text: response.text,
                severity: response.severity,
            };
            setMessages(prev => [...prev, botMessage]);

        } catch (error) {
            console.error("Chatbot failed:", error);
            const errorMessage: Message = { role: 'model', text: "Sorry, I'm having trouble connecting. Please try again later." };
            setMessages(prev => [...prev, errorMessage]);
            toast({
                variant: "destructive",
                title: "Chatbot Error",
                description: "Could not get a response from the AI assistant.",
            });
        } finally {
            setLoading(false);
        }
    };

    const currentLanguageName = locales.find(l => l.code === selectedLang)?.name || 'Language';


    return (
        <>
            <Button
                onClick={handleToggle}
                className="fixed bottom-6 right-6 h-16 w-16 rounded-full shadow-lg z-50"
            >
                {isOpen ? <X className="h-8 w-8" /> : <Bot className="h-8 w-8" />}
            </Button>
            
            {isOpen && (
                <div className="fixed bottom-24 right-6 w-full max-w-sm z-50 backdrop-blur-sm rounded-lg border">
                    <Card className="flex flex-col h-[60vh] shadow-xl bg-background/90">
                        <CardHeader>
                            <div className="flex justify-between items-center">
                                <div>
                                    <CardTitle className="flex items-center gap-2"><Bot /> {t('Chatbot.title')}</CardTitle>
                                    <CardDescription>{t('Chatbot.description')}</CardDescription>
                                </div>
                                <div className="flex items-center gap-1">
                                    <DropdownMenu>
                                        <DropdownMenuTrigger asChild>
                                            <Button variant="ghost" size="icon">
                                                <Languages className="h-5 w-5" />
                                            </Button>
                                        </DropdownMenuTrigger>
                                        <DropdownMenuContent align="end">
                                            <DropdownMenuLabel>Language: {currentLanguageName}</DropdownMenuLabel>
                                            <DropdownMenuSeparator />
                                            {locales.map((l) => (
                                                <DropdownMenuItem key={l.code} onSelect={() => setSelectedLang(l.code)}>
                                                    {l.name}
                                                </DropdownMenuItem>
                                            ))}
                                        </DropdownMenuContent>
                                    </DropdownMenu>
                                </div>
                            </div>
                        </CardHeader>
                        <CardContent className="flex-1 overflow-hidden">
                            <ScrollArea className="h-full pr-4">
                                 <div className="space-y-4" ref={scrollAreaRef}>
                                {messages.map((msg, index) => (
                                    <div key={index} className={cn("flex items-end gap-2", msg.role === 'user' ? "justify-end" : "justify-start")}>
                                        {msg.role === 'model' && <Bot className="h-6 w-6 text-primary flex-shrink-0"/>}
                                        <div className={cn("max-w-xs rounded-lg px-3 py-2", msg.role === 'user' ? 'bg-primary text-primary-foreground' : 'bg-muted')}>
                                            <p className="text-sm">{msg.text}</p>
                                            {msg.severity && msg.severity !== 'None' && (
                                                <div className="mt-2">
                                                    <Badge variant={severityConfig[msg.severity].badgeVariant}>
                                                        {t('Chatbot.severity', { severity: msg.severity })}
                                                    </Badge>
                                                </div>
                                            )}
                                        </div>
                                    </div>
                                ))}
                                {loading && (
                                     <div className="flex items-end gap-2 justify-start">
                                        <Bot className="h-6 w-6 text-primary flex-shrink-0"/>
                                        <div className="max-w-xs rounded-lg px-3 py-2 bg-muted">
                                            <Loader2 className="h-5 w-5 animate-spin" />
                                        </div>
                                    </div>
                                )}
                                </div>
                            </ScrollArea>
                        </CardContent>
                        <CardFooter>
                           <form onSubmit={handleSubmit} className="flex w-full items-center gap-2">
                                <Input
                                    value={input}
                                    onChange={(e) => setInput(e.target.value)}
                                    placeholder={t('Chatbot.placeholder')}
                                    disabled={loading || listening}
                                />
                                {browserSupportsSpeechRecognition && (
                                    <Button type="button" size="icon" onClick={handleVoiceRecording} disabled={loading} variant={listening ? 'destructive' : 'outline'}>
                                        {listening ? <StopCircle /> : <Mic />}
                                    </Button>
                                )}
                                <Button type="submit" disabled={loading || !input.trim()}>{t('Chatbot.send')}</Button>
                           </form>
                        </CardFooter>
                    </Card>
                </div>
            )}
        </>
    );
}
