import { Vercel } from '@vercel/sdk'

export const vercel = new Vercel({
    bearerToken: process.env.VERCEL_BEARER_TOKEN
})

// console.log(process.env.VERCEL_BEARER_TOKEN)

// async function testVercel() {
//     const deployments = await vercel.user.getAuthUser()
//     console.log('Deployments:', deployments)
// }

// testVercel()