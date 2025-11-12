import InvoiceGenerator from '@/components/invoice/GenerateInvoice'
import InvoiceForm from '@/components/invoice/GenerateInvoice'
import SidebarLayout from '@/components/sidebar/Sidebar'
import React from 'react'

export default function  page()  {
  return (
    <SidebarLayout>
      <InvoiceGenerator />
    </SidebarLayout>
  )
}
