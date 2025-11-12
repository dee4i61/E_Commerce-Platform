// src/app/orders/page.js
"use client";

import Orders from "@/components/orders/Orders";
import SidebarLayout from "@/components/sidebar/Sidebar";

export default function OrdersPage() {
  return(
    <SidebarLayout>
      <Orders />
    </SidebarLayout>
    
  ) ;
}