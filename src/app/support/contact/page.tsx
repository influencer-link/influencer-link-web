"use client";

import { 
  Mail, 
  MessageSquare, 
  MapPin, 
  Send,
  Globe,
  AtSign,
  SendHorizontal
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { 
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useState } from "react";
import { toast } from "sonner";

export default function ContactPage() {
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    // Simulate API call
    setTimeout(() => {
      setIsSubmitting(false);
      toast.success("Message sent successfully! We'll get back to you soon.");
    }, 1500);
  };

  const contactMethods = [
    {
      icon: Mail,
      title: "Email Support",
      detail: "support@influencehub.id",
      desc: "For general queries and account issues."
    },
    {
      icon: MessageSquare,
      title: "Live Chat",
      detail: "Available 24/7",
      desc: "Instant help for active campaigns."
    },
    {
      icon: MapPin,
      title: "HQ Office",
      detail: "HSR Layout, Bangalore",
      desc: "Visit our creator space by appointment."
    }
  ];

  return (
    <div className="container mx-auto px-6 max-w-6xl animate-in fade-in duration-700">
      <div className="grid lg:grid-cols-2 gap-12 lg:gap-20">
        {/* Left Col: Info */}
        <div className="space-y-12 py-8">
          <div className="space-y-4">
            <h1 className="text-4xl md:text-6xl font-extrabold tracking-tight">Let&apos;s talk.</h1>
            <p className="text-muted-foreground text-lg max-w-md leading-relaxed">
              Have a question about campaigns, payments, or verification? Our team is human and ready to help.
            </p>
          </div>

          <div className="space-y-8">
            {contactMethods.map((method, i) => (
              <div key={i} className="flex gap-5 group">
                <div className="h-12 w-12 rounded-2xl bg-card border border-border/50 flex items-center justify-center group-hover:bg-primary group-hover:text-white transition-all shadow-sm">
                  <method.icon className="h-5 w-5" />
                </div>
                <div>
                  <h3 className="font-bold text-foreground">{method.title}</h3>
                  <p className="text-sm font-semibold gradient-text">{method.detail}</p>
                  <p className="text-xs text-muted-foreground mt-1">{method.desc}</p>
                </div>
              </div>
            ))}
          </div>

          <div className="pt-8 border-t border-border/50">
            <p className="text-sm font-bold uppercase tracking-widest text-muted-foreground mb-4">Follow our journey</p>
            <div className="flex gap-4">
              {[SendHorizontal, AtSign, Globe].map((Icon, i) => (
                <div key={i} className="h-10 w-10 rounded-full bg-muted flex items-center justify-center hover:bg-primary/10 hover:text-primary transition-all cursor-pointer">
                  <Icon className="h-4 w-4" />
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Right Col: Form */}
        <div className="relative">
          {/* Decorative background blur */}
          <div className="absolute -top-10 -right-10 h-64 w-64 rounded-full bg-primary/5 blur-[100px] -z-10" />
          
          <div className="bg-card border border-border/60 rounded-[2.5rem] p-8 md:p-10 shadow-xl shadow-brand-violet/5">
            <form onSubmit={handleSubmit} className="space-y-6">
              <div className="grid sm:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="name">Full Name</Label>
                  <Input id="name" placeholder="John Doe" className="rounded-xl h-12 bg-muted/20 border-border/50" required />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="email">Work Email</Label>
                  <Input id="email" type="email" placeholder="john@example.com" className="rounded-xl h-12 bg-muted/20 border-border/50" required />
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="subject">Subject</Label>
                <Select required>
                  <SelectTrigger className="rounded-xl h-12 bg-muted/20 border-border/50">
                    <SelectValue placeholder="What are you looking for?" />
                  </SelectTrigger>
                  <SelectContent className="rounded-xl">
                    <SelectItem value="verification">Verification Issue</SelectItem>
                    <SelectItem value="payments">Payment & Payouts</SelectItem>
                    <SelectItem value="brands">Brand Onboarding</SelectItem>
                    <SelectItem value="other">Everything else</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <Label htmlFor="message">Message</Label>
                <Textarea 
                  id="message" 
                  placeholder="How can we help you today?" 
                  className="rounded-2xl bg-muted/20 border-border/50 min-h-[150px] resize-none" 
                  required
                />
              </div>

              <Button 
                type="submit" 
                disabled={isSubmitting}
                className="w-full h-14 rounded-2xl gradient-brand border-0 text-white font-bold text-lg hover:opacity-90 transition-all active:scale-[0.98] shadow-lg shadow-brand-violet/20"
              >
                {isSubmitting ? (
                  "Sending message..."
                ) : (
                  <>
                    Send Message <Send className="ml-2 h-5 w-5" />
                  </>
                )}
              </Button>
              
              <p className="text-[10px] text-center text-muted-foreground px-4">
                By sending this message, you agree to our <a href="/support/privacy" className="underline underline-offset-2">Privacy Policy</a> regarding data handling.
              </p>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
}
