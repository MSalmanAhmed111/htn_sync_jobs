#SCRIPT
clear
echo "Starting Script";
ls
cd /c/setups/hilton/hilton_repl_sync/code;
npm run dev; 
echo "Ending Script";

#cd /d/setups/hilton/crons;
#node sync.all.js;