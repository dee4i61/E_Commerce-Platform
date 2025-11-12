"use client"

import { useRouter } from 'next/navigation';
import Products from '@/components/products/Products';
import React from 'react';
import SidebarLayout from '@/components/sidebar/Sidebar';

const ProductsPage = () => {
  const router = useRouter();

  return (
    <SidebarLayout>
      <Products />
    </SidebarLayout>
  );
};

export default ProductsPage;
