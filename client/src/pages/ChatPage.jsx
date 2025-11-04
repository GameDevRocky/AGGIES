import { useEffect, useState } from "react";



const Chat = () =>{
    const [response, setResponse] = useState("")

    const getChat = () =>{

        const helper = async () =>{

            const res = await fetch("http://localhost:5000/api/ai/getMessage", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({  }),
            });

            setResponse(await res.json())

            
        }
        helper();


    }


    return(
        <div>
            <button onClick= {getChat} > Get Chat</button>
            <h1> {response? response.data : "empty"} </h1>


        </div>
    )


}
export default Chat;