// import 'dotenv/config';
// import { PrismaClient } from '@prisma/client';
// import bcrypt from 'bcrypt';

// const prisma = new PrismaClient();



// async function main() {
//   const saltRounds = 10;
//   const defaultPassword = '12345678';
//   const hashedPassword = await bcrypt.hash(defaultPassword, saltRounds);

  

//   // === 4. Create Users for Each Role ===

//   const usersData = [
//     {
//       user_id: 101,
//       username: 'admin_john',
//       email: 'admin@example.com',
//       full_name: 'John Admin',
//       role_id: 1,
//       gender: 'male',
//     },
//     {
//       user_id: 102,
//       username: 'coord_anna',
//       email: 'coordinator@example.com',
//       full_name: 'Anna Coordinator',
//       role_id: 2,
//       gender: 'female',
//     },
//     {
//       user_id: 103,
//       username: 'acct_mike',
//       email: 'accountant@example.com',
//       full_name: 'Mike Accountant',
//       role_id: 3,
//       gender: 'male',
//     },
//     {
//       user_id: 104,
//       username: 'teach_sarah',
//       email: 'teacher@example.com',
//       full_name: 'Sarah Teacher',
//       role_id: 4,
//       gender: 'female',
//     },
//     {
//       user_id: 105,
//       username: 'stud_alex',
//       email: 'student@example.com',
//       full_name: 'Alex Student',
//       role_id: 5,
//       gender: 'male',
//       current_semester: 1,
//     },
//   ];

//   for (const userData of usersData) {
//     await prisma.user.upsert({
//       where: { email: userData.email },
//       update: {},
//       create: {
//         user_id: userData.user_id,
//         username: userData.username,
//         email: userData.email,
//         password: hashedPassword,
//         full_name: userData.full_name,
//         role_id: userData.role_id,
//         gender: userData.gender,
//         email_verified: true,
//         created_at: new Date(),
//         updated_at: new Date(),
//       },
//     });
//   }
//   console.log('👥 Users seeded successfully');

 

// }
// main()
//   .catch((e) => {
//     console.error('❌ Seeding failed:', e);
//     process.exit(1);
//   })
//   .finally(async () => {
//     await prisma.$disconnect();
//   });


import 'dotenv/config';
import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcrypt';

const prisma = new PrismaClient();

async function main() {
  const saltRounds = 10;
  const defaultPassword = '12345678';
  const hashedPassword = await bcrypt.hash(defaultPassword, saltRounds);




  // === 4. Create Users for Each Role ===

  // const usersData = [
  //   {
  //   //   user_id: 101,
  //   //   username: 'admin_john',
  //   //   email: 'admin@example.com',
  //   //   full_name: 'John Admin',
  //   //   role_id: 1,
  //   //   gender: 'male',
  //   // },
  //   // {
  //   //   user_id: 102,
  //   //   username: 'coord_anna',
  //   //   email: 'coordinator@example.com',
  //   //   full_name: 'Anna Coordinator',
  //   //   role_id: 2,
  //   //   gender: 'female',
  //   // },
  //   // {
  //   //   user_id: 103,
  //   //   username: 'acct_mike',
  //   //   email: 'accountant@example.com',
  //   //   full_name: 'Mike Accountant',
  //   //   role_id: 3,
  //   //   gender: 'male',
  //   // },
  //   // {
  //   //   user_id: 104,
  //   //   username: 'teach_sarah',
  //   //   email: 'teacher@example.com',
  //   //   full_name: 'Sarah Teacher',
  //   //   role_id: 4,
  //   //   gender: 'female',
  //   // },
  //   // {
  //   //   user_id: 105,
  //   //   username: 'stud_alex',
  //   //   email: 'student@example.com',
  //   //   full_name: 'Alex Student',
  //   //   role_id: 5,
  //   //   gender: 'male',
  //   //   current_semester: 1,
  //   // },
  //   {
  //     user_id: 106,
  //     username: 'soniya',
  //     email: 'soniya@example.com',
  //     full_name: 'Soniya Admin',
  //     role_id: 1, // Admin role
  //     gender: 'female',
  //   },
  // ];

  const userData =  {
      // user_id:,
      username: 'soniya',
      email: 'soniya@example.com',
      full_name: 'Soniya Admin',
    role : 1, // Admin role
      gender: 'female',
    }

  // for (const userData of usersData) {
    await prisma.user.upsert({
      where: { email: userData.email },
      update: {},
      create: {
        // user_id: userData.user_id,
        username: userData.username,
        email: userData.email,
        password: hashedPassword,
        full_name: userData.full_name,
        role_id: userData.role_id,
        gender: userData.gender,
        created_at: new Date(),
        updated_at: new Date(),
        ...(userData.current_semester && { current_semester: userData.current_semester }),
      },
    });
  // }
  console.log('👥 Users seeded successfully');
}

main()
  .catch((e) => {
    console.error('❌ Seeding failed:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });