"use client";

import { useEffect, useState } from "react";
import {
  Users,
  UserPlus,
  Shield,
  MoreVertical,
  Mail,
  Trash2,
  Loader2,
  CheckCircle2,
  UserCircle2,
  ExternalLink,
  ShieldAlert,
} from "lucide-react";
import {
  getBrandTeamAction,
  inviteBrandMemberAction,
  removeBrandMemberAction,
} from "@/actions/brand-actions";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
  DialogFooter,
} from "@/components/ui/dialog";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { toast } from "sonner";
import { BrandMemberDto } from "@/lib/brand-api";
import { Badge } from "@/components/ui/badge";
import { useBrandSession } from "@/contexts/brand-session";
import { cn } from "@/lib/utils";

export default function TeamPage() {
  const { user: currentUser, brand } = useBrandSession();
  const [members, setMembers] = useState<BrandMemberDto[]>([]);
  const [loading, setLoading] = useState(true);
  const [inviting, setInviting] = useState(false);
  const [isInviteOpen, setIsInviteOpen] = useState(false);

  const [inviteEmail, setInviteEmail] = useState("");
  const [inviteRole, setInviteRole] = useState<"ADMIN" | "MEMBER">("MEMBER");

  const isVerified = brand?.verificationStatus === "VERIFIED";

  const fetchTeam = async () => {
    try {
      const data = await getBrandTeamAction();
      setMembers(data.members);
    } catch (error) {
      toast.error("Failed to load team members");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchTeam();
  }, []);

  const handleInvite = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!isVerified) {
      toast.error("Please verify your brand to invite team members");
      return;
    }
    setInviting(true);
    try {
      await inviteBrandMemberAction({ email: inviteEmail, role: inviteRole });
      toast.success("Invitation sent successfully");
      setIsInviteOpen(false);
      setInviteEmail("");
      fetchTeam();
    } catch (error: any) {
      toast.error(error.message || "Failed to send invitation");
    } finally {
      setInviting(false);
    }
  };

  const handleRemove = async (memberId: string) => {
    try {
      await removeBrandMemberAction(memberId);
      toast.success("Member removed from organization");
      fetchTeam();
    } catch (error: any) {
      toast.error(error.message || "Failed to remove member");
    }
  };

  if (loading) {
    return (
      <div className="flex h-[70vh] items-center justify-center">
        <div className="relative">
          <div className="h-16 w-16 rounded-full border-t-2 border-primary animate-spin" />
          <Users className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 h-6 w-6 text-primary/50" />
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-10 animate-in fade-in slide-in-from-bottom-4 duration-700">
      {/* Header Section */}
      <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between pb-2">
        <div className="space-y-2">
          <div className="flex items-center gap-2 text-primary font-bold tracking-wider text-xs uppercase">
            <Users className="h-4 w-4" />
            <span>Organization</span>
          </div>
          <h1 className="text-4xl font-black tracking-tight lg:text-5xl">
            Meet your <span className="gradient-text">Team</span>
          </h1>
          <p className="text-muted-foreground text-lg max-w-2xl">
            Collaborate seamlessly with your colleagues. Manage permissions,
            track activity, and scale your influence together.
          </p>
        </div>

        <Dialog open={isInviteOpen} onOpenChange={setIsInviteOpen}>
          <DialogTrigger asChild>
            <Button
              className={cn(
                "h-14 px-8 rounded-2xl border-0 text-white font-bold text-base transition-all active:scale-95 shadow-xl shadow-primary/20",
                isVerified
                  ? "gradient-brand"
                  : "bg-zinc-800 cursor-not-allowed",
              )}
            >
              <UserPlus className="mr-2 h-5 w-5" />
              Invite Colleague
            </Button>
          </DialogTrigger>
          <DialogContent className="sm:max-w-[450px] rounded-[2.5rem] border-white/10 glass p-8">
            {!isVerified ? (
              <div className="text-center py-6 space-y-4">
                <div className="h-16 w-16 bg-amber-500/10 rounded-full flex items-center justify-center mx-auto">
                  <ShieldAlert className="h-8 w-8 text-amber-500" />
                </div>
                <DialogHeader>
                  <DialogTitle className="text-2xl font-bold text-center">
                    Verification Required
                  </DialogTitle>
                  <DialogDescription className="text-center text-muted-foreground">
                    You must verify your business before you can invite other
                    members to join your organization.
                  </DialogDescription>
                </DialogHeader>
                <Button
                  className="w-full gradient-brand rounded-2xl h-12"
                  onClick={() => (window.location.href = "/brand/verify")}
                >
                  Go to Verification
                </Button>
              </div>
            ) : (
              <>
                <DialogHeader>
                  <DialogTitle className="text-2xl font-bold">
                    Expand your circle
                  </DialogTitle>
                  <DialogDescription className="text-muted-foreground">
                    Invite a new member to join {brand?.name}. They will receive
                    an email to set up their account.
                  </DialogDescription>
                </DialogHeader>
                <form onSubmit={handleInvite} className="space-y-6 pt-4">
                  <div className="space-y-2">
                    <Label
                      htmlFor="email"
                      className="text-xs font-bold uppercase tracking-widest text-muted-foreground ml-1"
                    >
                      Email Address
                    </Label>
                    <div className="relative">
                      <Mail className="absolute left-4 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                      <Input
                        id="email"
                        type="email"
                        placeholder="colleague@company.com"
                        value={inviteEmail}
                        onChange={(e) => setInviteEmail(e.target.value)}
                        className="pl-12 h-12 rounded-2xl bg-white/5 border-white/10 focus:ring-primary/20"
                        required
                      />
                    </div>
                  </div>
                  <div className="space-y-2">
                    <Label
                      htmlFor="role"
                      className="text-xs font-bold uppercase tracking-widest text-muted-foreground ml-1"
                    >
                      Access Level
                    </Label>
                    <Select
                      value={inviteRole}
                      onValueChange={(v: any) => setInviteRole(v)}
                    >
                      <SelectTrigger className="h-12 rounded-2xl bg-white/5 border-white/10">
                        <SelectValue placeholder="Select a role" />
                      </SelectTrigger>
                      <SelectContent className="rounded-2xl border-white/10 glass backdrop-blur-3xl">
                        <SelectItem
                          value="MEMBER"
                          className="rounded-xl py-3 cursor-pointer"
                        >
                          <div className="font-bold">Member</div>
                          <div className="text-[10px] text-muted-foreground">
                            Can manage campaigns and deals
                          </div>
                        </SelectItem>
                        <SelectItem
                          value="ADMIN"
                          className="rounded-xl py-3 cursor-pointer"
                        >
                          <div className="font-bold">Administrator</div>
                          <div className="text-[10px] text-muted-foreground">
                            Full access + team management
                          </div>
                        </SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <DialogFooter className="pt-2">
                    <Button
                      type="submit"
                      disabled={inviting || !inviteEmail}
                      className="w-full h-12 gradient-brand rounded-2xl border-0 font-bold"
                    >
                      {inviting ? (
                        <Loader2 className="h-5 w-5 animate-spin" />
                      ) : (
                        "Send Invitation"
                      )}
                    </Button>
                  </DialogFooter>
                </form>
              </>
            )}
          </DialogContent>
        </Dialog>
      </div>

      {/* Main Content Card */}
      <div className="relative group">
        <div className="absolute -inset-1 bg-gradient-to-r from-primary/20 to-accent/20 rounded-[2.5rem] blur opacity-25 group-hover:opacity-40 transition duration-1000" />
        <div className="relative rounded-[2.5rem] border border-white/10 glass overflow-hidden shadow-2xl">
          <div className="overflow-x-auto">
            <table className="w-full text-left">
              <thead>
                <tr className="border-b border-white/5 bg-white/[0.02]">
                  <th className="px-8 py-6 text-[10px] font-black uppercase tracking-[0.2em] text-muted-foreground">
                    Member
                  </th>
                  <th className="px-8 py-6 text-[10px] font-black uppercase tracking-[0.2em] text-muted-foreground">
                    Access Level
                  </th>
                  <th className="px-8 py-6 text-[10px] font-black uppercase tracking-[0.2em] text-muted-foreground">
                    Availability
                  </th>
                  <th className="px-8 py-6 text-[10px] font-black uppercase tracking-[0.2em] text-muted-foreground text-right">
                    Settings
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/5">
                {members.map((member) => (
                  <tr
                    key={member.id}
                    className="group/row hover:bg-white/[0.03] transition-all duration-300"
                  >
                    <td className="px-8 py-6">
                      <div className="flex items-center gap-4">
                        <div className="relative">
                          <div className="flex h-12 w-12 items-center justify-center rounded-[1.2rem] gradient-brand text-sm font-black text-white shadow-lg shadow-primary/20 ring-2 ring-white/10">
                            {member.email.slice(0, 2).toUpperCase()}
                          </div>
                          {member.status === "ACTIVE" && (
                            <div className="absolute -bottom-1 -right-1 h-4 w-4 rounded-full border-2 border-[#0a0a0a] bg-emerald-500" />
                          )}
                        </div>
                        <div>
                          <p className="text-base font-bold tracking-tight flex items-center gap-2">
                            {member.email}
                            {member.id === currentUser?.userId && (
                              <span className="text-[10px] bg-primary/10 text-primary px-2 py-0.5 rounded-full font-black uppercase tracking-tighter">
                                You
                              </span>
                            )}
                          </p>
                          <div className="flex items-center gap-2 mt-0.5">
                            <p className="text-[10px] text-muted-foreground uppercase tracking-widest font-black">
                              Joined{" "}
                              {new Date(member.createdAt).toLocaleDateString(
                                undefined,
                                { month: "short", year: "numeric" },
                              )}
                            </p>
                          </div>
                        </div>
                      </div>
                    </td>
                    <td className="px-8 py-6">
                      <div className="flex items-center gap-2">
                        {member.role === "OWNER" ? (
                          <div className="flex items-center gap-2 bg-amber-500/10 text-amber-500 border border-amber-500/20 rounded-xl px-4 py-1.5 text-xs font-black uppercase tracking-widest">
                            <Shield className="h-3.5 w-3.5" /> Owner
                          </div>
                        ) : member.role === "ADMIN" ? (
                          <div className="flex items-center gap-2 bg-primary/10 text-primary border border-primary/20 rounded-xl px-4 py-1.5 text-xs font-black uppercase tracking-widest">
                            Admin
                          </div>
                        ) : (
                          <div className="flex items-center gap-2 bg-white/5 text-zinc-400 border border-white/10 rounded-xl px-4 py-1.5 text-xs font-black uppercase tracking-widest">
                            Member
                          </div>
                        )}
                      </div>
                    </td>
                    <td className="px-8 py-6">
                      <div className="flex items-center gap-2">
                        {member.status === "ACTIVE" ? (
                          <Badge
                            variant="outline"
                            className="bg-emerald-500/5 text-emerald-500 border-emerald-500/20 rounded-lg px-3 py-1 font-bold"
                          >
                            Active Account
                          </Badge>
                        ) : (
                          <Badge
                            variant="outline"
                            className="bg-amber-500/5 text-amber-500 border-amber-500/20 rounded-lg px-3 py-1 font-bold animate-pulse"
                          >
                            Invite Sent
                          </Badge>
                        )}
                      </div>
                    </td>
                    <td className="px-8 py-6 text-right">
                      {member.role !== "OWNER" &&
                        member.id !== currentUser?.userId && (
                          <DropdownMenu>
                            <DropdownMenuTrigger asChild>
                              <Button
                                variant="ghost"
                                size="icon"
                                className="h-10 w-10 rounded-xl hover:bg-white/10 transition-colors"
                              >
                                <MoreVertical className="h-5 w-5" />
                              </Button>
                            </DropdownMenuTrigger>
                            <DropdownMenuContent
                              align="end"
                              className="rounded-2xl border-white/10 glass backdrop-blur-3xl p-2 min-w-[200px]"
                            >
                              <DropdownMenuItem className="rounded-xl py-3 gap-3 cursor-pointer">
                                <UserCircle2 className="h-4 w-4" /> View Profile
                              </DropdownMenuItem>
                              <DropdownMenuItem className="rounded-xl py-3 gap-3 cursor-pointer">
                                <ExternalLink className="h-4 w-4" /> Activity
                                Log
                              </DropdownMenuItem>
                              <div className="h-px bg-white/5 my-2" />
                              <DropdownMenuItem
                                className="text-destructive focus:text-destructive rounded-xl py-3 gap-3 cursor-pointer"
                                onClick={() => handleRemove(member.id)}
                              >
                                <Trash2 className="h-4 w-4" /> Remove from Team
                              </DropdownMenuItem>
                            </DropdownMenuContent>
                          </DropdownMenu>
                        )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      {/* Info Cards Section */}
      <div className="grid gap-6 md:grid-cols-3 pt-6">
        {[
          {
            title: "Centralized Billing",
            desc: "One billing profile for the entire organization. Manage invoices and payment methods in one place.",
            icon: Shield,
            color: "text-amber-500",
            bg: "bg-amber-500/10",
          },
          {
            title: "Shared Assets",
            desc: "Campaign drafts, creator shortlists, and deal history are shared across the team for better visibility.",
            icon: CheckCircle2,
            color: "text-primary",
            bg: "bg-primary/10",
          },
          {
            title: "Global Context",
            desc: "Any team member can pick up a conversation with a creator, ensuring no deal falls through the cracks.",
            icon: Mail,
            color: "text-emerald-500",
            bg: "bg-emerald-500/10",
          },
        ].map((item, i) => (
          <div key={i} className="relative group">
            <div className="absolute -inset-1 bg-gradient-to-r from-white/10 to-white/5 rounded-3xl blur-sm opacity-0 group-hover:opacity-100 transition duration-500" />
            <div className="relative rounded-3xl border border-white/10 glass p-8 space-y-4">
              <div
                className={cn(
                  "h-14 w-14 rounded-2xl flex items-center justify-center shadow-inner",
                  item.bg,
                )}
              >
                <item.icon className={cn("h-7 w-7", item.color)} />
              </div>
              <h3 className="text-xl font-black tracking-tight">
                {item.title}
              </h3>
              <p className="text-sm text-muted-foreground leading-relaxed font-medium">
                {item.desc}
              </p>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
