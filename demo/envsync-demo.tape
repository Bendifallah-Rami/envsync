Output assets/envsync-demo.gif

Set Shell "cmd"
Set FontSize 18
Set Width 820
Set Height 420
Set Theme "Dracula"
Set Framerate 15
Set TypingSpeed 10ms

# Work in an isolated directory so the recording never changes project files.
Type "mkdir .demo && cd .demo"
Enter
Sleep 500ms

Type "echo PORT=3000>.env && echo API_KEY=secret>>.env && echo PORT= >.env.example"
Enter
Sleep 500ms

Type "type .env && type .env.example"
Enter
Sleep 1s

Type "node ..\\dist\\cli.js check"
Enter
Sleep 1s

Type "node ..\\dist\\cli.js sync --yes"
Enter
Sleep 1s

Type "node ..\\dist\\cli.js check"
Enter
Sleep 2s

Type "cd .. && rmdir /s /q .demo"
Enter
Sleep 500ms
