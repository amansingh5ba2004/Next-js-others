import { NextResponse } from "next/server";
import { auth } from "@clerk/nextjs/server";
import prisma from "@/lib/prisma";


export async function POST(){
    const { userId } = await auth();

    if(!userId){
        return NextResponse.json({error: "Unauthorized"}, {status: 401});
    }

    // capture payment details from the request body
    

    try {
        await prisma.user.findUnique({where: {id: userId}}) ;

        if(!userId){
        return NextResponse.json({error: "user not found"}, {status: 401});
    }

        const subscriptionEnds = new Date();
        subscriptionEnds.setMonth(subscriptionEnds.getMonth() + 1);

      const updateUser  =  await prisma.user.update({
            where: {id: userId},
            data: {
                isSubscribed: true ,
                subscriptionEnds: subscriptionEnds
            }
        });

        return NextResponse.json({message: "Subscription successful", 
                                 subscriptionEnds: updateUser.subscriptionEnds
                                 }, {status: 200}
                                );
     
     
    } catch (err) {
        console.error("Error processing subscription:", err);
        return NextResponse.json({error: "Internal Server Error"}, {status: 500});
    }

}

export async function GET(){
     const {userId} = auth() ;

    if(!userId){
        return NextResponse.json({error: "Unauthorized"}, {status: 401});
    }

    try {
        const user = await prisma.user.findUnique(
            {
                where: {id: userId},
                select:{
                    isSubscribed: true,
                    subscriptionEnds: true ,
                }
            }
        )

        if(!user){
        return NextResponse.json({error: "user not found"}, {status: 401});
        }

     const now = new Date();

     if(userId.isSubscribed && userId.subscriptionEnds < now) {
          await prisma.user.update({
            where: {id: userId},
            data: {
                isSubscribed: false,
                subscriptionEnds: null
            }    
        });


        return NextResponse.json({ isSubscribed: false,
                subscriptionEnds: null},
            );
        }

       return NextResponse.json({
         isSubscribed: user.isSubscribed ,
        subscriptionEnds: user.subscriptionEnds
       })

    } catch (err) {
        console.error("Error fetching user:", err);
        return NextResponse.json({error: "Internal Server Error"}, {status: 500});  
        
    }
}