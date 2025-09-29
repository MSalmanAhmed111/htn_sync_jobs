#SCRIPT
clear
echo "Starting sync";
ls
cd /c/setups/hilton/hilton_repl_sync/code/app/crons;
node sync.all.batch.js;
echo "Ending sync";