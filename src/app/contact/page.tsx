'use client'

import { useState } from 'react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { toast } from '@/hooks/use-toast'
import { createClientClient } from '@/lib/supabase/index'
import { Breadcrumb } from '@/components/layout/Breadcrumb'
import { ContentContainer } from '@/components/layout/ContentContainer'

export default function ContactPage() {
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    message: ''
  })

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    try {
      const { error } = await supabase
        .from('messages')
        .insert([
          {
            name: formData.name,
            email: formData.email,
            message: formData.message
          }
        ])

      if (error) throw error

      toast({
        title: 'Message sent!',
        description: 'We will get back to you as soon as possible.'
      })
      setFormData({ name: '', email: '', message: '' })
    } catch (error) {
      toast({
        title: 'Error',
        description: 'Failed to send message. Please try again.',
        variant: 'destructive'
      })
    }
  }

  return (
    <>
      <Breadcrumb items={[
        { label: 'Contact Us' }
      ]} />
      
      <ContentContainer>
        <div className="prose max-w-none">
          <h1 className="text-3xl font-bold mb-6 text-[#333333]">Contact Us</h1>
          
          <div className="grid md:grid-cols-2 gap-8">
            <div>
              <h2 className="text-2xl font-semibold mb-4 text-[#333333]">Get in Touch</h2>
              <p className="mb-4 text-[#666666]">
                Have questions or need assistance? We're here to help!
              </p>
              
              <div className="space-y-4">
                <div>
                  <h3 className="font-semibold text-[#333333]">Email</h3>
                  <p className="text-[#666666]">support@martekplace.com</p>
                </div>
                
                <div>
                  <h3 className="font-semibold text-[#333333]">Phone</h3>
                  <p className="text-[#666666]">(123) 456-7890</p>
                </div>
                
                <div>
                  <h3 className="font-semibold text-[#333333]">Address</h3>
                  <p className="text-[#666666]">
                    123 Art Street<br />
                    Creative City, 12345
                  </p>
                </div>
              </div>
            </div>
            
            <div>
              <h2 className="text-2xl font-semibold mb-4 text-[#333333]">Send a Message</h2>
              <form onSubmit={handleSubmit} className="space-y-4">
                <div>
                  <label htmlFor="name" className="block text-sm font-medium text-[#333333] mb-1">
                    Name
                  </label>
                  <Input
                    id="name"
                    value={formData.name}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                    required
                    className="w-full px-4 py-2 border border-[#E5E5E0] rounded-md focus:outline-none focus:ring-2 focus:ring-[#D4D4CC]"
                  />
                </div>
                
                <div>
                  <label htmlFor="email" className="block text-sm font-medium text-[#333333] mb-1">
                    Email
                  </label>
                  <Input
                    id="email"
                    type="email"
                    value={formData.email}
                    onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                    required
                    className="w-full px-4 py-2 border border-[#E5E5E0] rounded-md focus:outline-none focus:ring-2 focus:ring-[#D4D4CC]"
                  />
                </div>
                
                <div>
                  <label htmlFor="message" className="block text-sm font-medium text-[#333333] mb-1">
                    Message
                  </label>
                  <Textarea
                    id="message"
                    value={formData.message}
                    onChange={(e) => setFormData({ ...formData, message: e.target.value })}
                    rows={4}
                    required
                    className="w-full px-4 py-2 border border-[#E5E5E0] rounded-md focus:outline-none focus:ring-2 focus:ring-[#D4D4CC]"
                  ></Textarea>
                </div>
                
                <Button type="submit" className="w-full bg-[#D4D4CC] text-[#333333] py-2 px-4 rounded-md hover:bg-[#C4C4BC] transition-colors">
                  Send Message
                </Button>
              </form>
            </div>
          </div>
        </div>
      </ContentContainer>
    </>
  )
}