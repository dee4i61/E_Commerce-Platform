import RFQManagement from '@/components/RFQ/RFQManagement'
import RfqRequest from '@/components/RFQ/RfqRequest'
import SidebarLayout from '@/components/sidebar/Sidebar'
import React from 'react'

const page = () => {
  return (
    <SidebarLayout>
      <RFQManagement />
    </SidebarLayout>
  )
}

export default page
