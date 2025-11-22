const { createClient } = require('@supabase/supabase-js')
require('dotenv').config()

// Supabase configuration
const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL
const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY

if (!supabaseUrl || !supabaseServiceKey) {
  console.error('❌ Missing Supabase environment variables!')
  console.error('Please make sure you have:')
  console.error('- NEXT_PUBLIC_SUPABASE_URL')
  console.error('- SUPABASE_SERVICE_ROLE_KEY')
  process.exit(1)
}

const supabase = createClient(supabaseUrl, supabaseServiceKey)

async function setupAdmin() {
  console.log('🔧 Setting up admin user...')
  
  // Admin credentials (you can change these)
  const adminEmail = 'admin@martekplace.com'
  const adminPassword = 'Admin123!@#'
  const adminName = 'Admin User'
  
  try {
    // Step 1: Create auth user
    console.log('📧 Creating auth user...')
    const { data: authData, error: authError } = await supabase.auth.admin.createUser({
      email: adminEmail,
      password: adminPassword,
      email_confirm: true // Auto-confirm email
    })
    
    if (authError) {
      if (authError.message.includes('already registered')) {
        console.log('⚠️  Admin user already exists in auth')
        // Get existing user
        const { data: existingUser } = await supabase.auth.admin.listUsers()
        const adminUser = existingUser.users.find(user => user.email === adminEmail)
        if (adminUser) {
          await createAdminProfile(adminUser.id, adminEmail, adminName)
        }
        return
      }
      throw authError
    }
    
    console.log('✅ Auth user created successfully')
    
    // Step 2: Create admin profile
    await createAdminProfile(authData.user.id, adminEmail, adminName)
    
  } catch (error) {
    console.error('❌ Error setting up admin:', error.message)
    process.exit(1)
  }
}

async function createAdminProfile(userId, email, name) {
  console.log('👤 Creating admin profile...')
  
  try {
    // Check if profile already exists
    const { data: existingProfile } = await supabase
      .from('profiles')
      .select('*')
      .eq('id', userId)
      .single()
    
    if (existingProfile) {
      if (existingProfile.role === 'admin') {
        console.log('✅ Admin profile already exists!')
        console.log('\n🎉 Admin Setup Complete!')
        console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━')
        console.log('📧 Email:', email)
        console.log('🔑 Password: Admin123!@#')
        console.log('🌐 Login URL: http://localhost:3000/auth/sign-in')
        console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━')
        return
      } else {
        // Update existing profile to admin
        const { error: updateError } = await supabase
          .from('profiles')
          .update({ role: 'admin' })
          .eq('id', userId)
        
        if (updateError) throw updateError
        console.log('✅ Updated existing profile to admin role')
      }
    } else {
      // Create new admin profile
      const { error: profileError } = await supabase
        .from('profiles')
        .insert({
          id: userId,
          email: email,
          full_name: name,
          role: 'admin'
        })
      
      if (profileError) throw profileError
      console.log('✅ Admin profile created successfully')
    }
    
    console.log('\n🎉 Admin Setup Complete!')
    console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━')
    console.log('📧 Email:', email)
    console.log('🔑 Password: Admin123!@#')
    console.log('🌐 Login URL: http://localhost:3000/auth/sign-in')
    console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━')
    console.log('\n💡 After logging in, you will be redirected to:')
    console.log('   /admin/dashboard')
    console.log('\n🔒 Security Note: Change the password after first login!')
    
  } catch (error) {
    console.error('❌ Error creating admin profile:', error.message)
    throw error
  }
}

// Run the setup
setupAdmin()
