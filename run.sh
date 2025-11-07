#!/bin/bash

# Navigate to server folder and run server
#echo "Starting server..."
#cd server || exit
#bash run_server.sh &  # run in background

# Navigate to client folder and run client
echo "Starting client..."
cd client || exit
bash run_client.sh

# Wait for all background processes
wait
