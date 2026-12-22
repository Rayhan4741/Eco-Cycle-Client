"use client";

import React, { useState, useEffect } from "react";
import { toast } from "sonner";
import { Save } from "lucide-react";
import { DashboardShell } from "@/components/layout/DashboardShell";
import { OPERATOR_NAV } from "@/components/layout/OperatorNav";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input, Label } from "@/components/ui/input";
import { ImageUploadField } from "@/components/ui/image-upload";
import { useAuth } from "@/context/AuthContext";
import { apiRequest } from "@/lib/api";

export default function OperatorProfilePage() {
  const { user, refreshUser } = useAuth();
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [address, setAddress] = useState("");
  const [image, setImage] = useState("");
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (user) {
      setName(user.name || "");
      setPhone(user.phone || "");
      setAddress(user.address || "");
      setImage(user.image || "");
    }
  }, [user]);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      await apiRequest("/api/users/me", {
        method: "PATCH",
        body: { name, phone, address, image },
      });
      await refreshUser();
      toast.success("Operator profile updated successfully.");
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Failed to update profile.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <DashboardShell
      allowedRole="OPERATOR"
      navItems={OPERATOR_NAV}
      title="Operator Profile"
    >
      <Card className="max-w-2xl">
        <CardHeader>
          <CardTitle>Operator Account Information</CardTitle>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSave} className="space-y-4">
            <div>
              <Label>Email Address</Label>
              <Input value={user?.email || ""} disabled />
            </div>

            <div>
              <Label htmlFor="op-name">Full Name</Label>
              <Input
                id="op-name"
                value={name}
                onChange={(e) => setName(e.target.value)}
                required
              />
            </div>

            <div>
              <Label htmlFor="op-phone">Phone Number</Label>
              <Input
                id="op-phone"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
              />
            </div>

            <div>
              <Label htmlFor="op-address">Hub / Address</Label>
              <Input
                id="op-address"
                value={address}
                onChange={(e) => setAddress(e.target.value)}
                placeholder="Operations Hub Address"
              />
            </div>

            <div>
              <Label>Operator Profile Image (Optional)</Label>
              <ImageUploadField
                value={image}
                onChange={setImage}
                folder="ecocycle/operators"
              />
            </div>

            <Button type="submit" loading={saving}>
              <Save className="h-4 w-4" />
              Save Changes
            </Button>
          </form>
        </CardContent>
      </Card>
    </DashboardShell>
  );
}
