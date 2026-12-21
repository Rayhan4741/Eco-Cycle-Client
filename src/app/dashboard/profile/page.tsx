"use client";

import React, { useState, useEffect } from "react";
import { toast } from "sonner";
import { Save } from "lucide-react";
import { DashboardShell } from "@/components/layout/DashboardShell";
import { CUSTOMER_NAV } from "@/components/layout/CustomerNav";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input, Label } from "@/components/ui/input";
import { ImageUploadField } from "@/components/ui/image-upload";
import { useAuth } from "@/context/AuthContext";
import { apiRequest } from "@/lib/api";

export default function CustomerProfilePage() {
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
      toast.success("Profile updated successfully.");
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Failed to update profile.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <DashboardShell
      allowedRole="CUSTOMER"
      navItems={CUSTOMER_NAV}
      title="Customer Profile"
    >
      <Card className="max-w-2xl">
        <CardHeader>
          <CardTitle>Account Information</CardTitle>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSave} className="space-y-4">
            <div>
              <Label>Email Address</Label>
              <Input value={user?.email || ""} disabled />
            </div>

            <div>
              <Label htmlFor="name">Full Name</Label>
              <Input
                id="name"
                value={name}
                onChange={(e) => setName(e.target.value)}
                required
              />
            </div>

            <div>
              <Label htmlFor="phone">Phone Number</Label>
              <Input
                id="phone"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
              />
            </div>

            <div>
              <Label htmlFor="address">Default Address</Label>
              <Input
                id="address"
                value={address}
                onChange={(e) => setAddress(e.target.value)}
                placeholder="House, Road, Area, City"
              />
            </div>

            <div>
              <Label>Profile Image (Optional)</Label>
              <ImageUploadField
                value={image}
                onChange={setImage}
                folder="ecocycle/profiles"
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
