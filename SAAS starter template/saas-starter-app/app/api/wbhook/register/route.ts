import { Webhook } from "svix";
import { headers } from "next/headers";
import { WebhookEvent } from "@clerk/nextjs/server";
import prisma from "@/lib/prisma";



export async function POST(req: Request) {
    const WEBHOOK_SECRET=process.env.WEBHOOK_SECRET ;

    if(!WEBHOOK_SECRET){
         throw new Error("WEBHOOK_SECRET is not set, please set it in your environment variables.");
    }

    const headerPayload = headers();
    const svix_id = (await headerPayload).get("svix-id");
    const svix_timestamp = (await headerPayload).get("svix-timestamp");
    const svix_signature = (await headerPayload).get( "svix-signature");


    if( !svix_id || !svix_timestamp || !svix_signature) {
        return new Response("Missing headers", { status: 400 });
    }

    const payload = await req.text();
    const body = JSON.stringify(payload);

    const wh = new Webhook(WEBHOOK_SECRET);
    
    let evt: WebhookEvent;
    try {

        evt = wh.verify(body, {
            "svix_id": svix_id,
            "svix_timestamp": svix_timestamp,
            "svix_signature": svix_signature,
        }) as WebhookEvent;
    }catch (err) {
        console.error("Webhook verification failed:", err);
        return new Response("Invalid signature", { status: 400 });
    }

    const {id} = evt.data ;
    const eventType = evt.type;
    // console.log("Received event:", eventType, "with ID:", id);
    if (eventType === "user.created") {
        try {
            const { email_addresses , primary_email_address_id } = evt.data 
            const primaryEmail = email_addresses.find(email => email.id === primary_email_address_id);
            if(!primaryEmail) {
                return new Response("Primary email not found", { status: 400 });
            }

            //create a user in neon (postgresql) database
             await prisma.user.create({
                data: {
                    id: evt.data.id,
                    email: primaryEmail.email_address,
                    isSubscribed: false,
                },
            });
            console.log("User created in database:", evt.data.id);
            return new Response("User created successfully", { status: 200 });


        } catch (error) {
            console.error("Error creating user in database:", error);
            return new Response("Error creating user", { status: 400 });
        }
    }
      
    return new Response("Webhook  received  successfully", { status: 200 });

} 




