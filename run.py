import subprocess
import sys
import os
import time
import webbrowser
import signal

def print_color(text, color):
    colors = {
        'green': '\033[92m',
        'yellow': '\033[93m',
        'red': '\033[91m',
        'blue': '\033[94m',
        'end': '\033[0m'
    }
    print(f"{colors.get(color, '')}{text}{colors['end']}")

def main():
    print_color("=" * 60, 'blue')
    print_color("OPMD 4-CLASS CLASSIFICATION SYSTEM", 'blue')
    print_color("=" * 60, 'blue')
    
    # Check if model exists
    if not os.path.exists("backend/models/EfficientNetB4.keras"):
        print_color("\n⚠️  Model not found at backend/models/EfficientNetB4.keras", 'yellow')
        print_color("Please copy your EfficientNetB4.keras file to this location.", 'yellow')
        response = input("\nContinue anyway? (y/n): ")
        if response.lower() != 'y':
            return
    
    # Check if virtual environment is activated
    if not hasattr(sys, 'real_prefix') and not sys.base_prefix != sys.prefix:
        print_color("\n⚠️  Virtual environment may not be activated!", 'yellow')
        print_color("Please activate venv first:", 'yellow')
        if sys.platform == "win32":
            print_color("   venv\\Scripts\\activate", 'yellow')
        else:
            print_color("   source venv/bin/activate", 'yellow')
        response = input("\nContinue anyway? (y/n): ")
        if response.lower() != 'y':
            return
    
    # Start backend
    print_color("\n🚀 Starting FastAPI backend...", 'green')
    if sys.platform == "win32":
        backend_process = subprocess.Popen(
            [sys.executable, "-m", "uvicorn", "backend.main:app", "--reload", "--host", "0.0.0.0", "--port", "8000"],
            creationflags=subprocess.CREATE_NEW_CONSOLE
        )
    else:
        backend_process = subprocess.Popen(
            [sys.executable, "-m", "uvicorn", "backend.main:app", "--reload", "--host", "0.0.0.0", "--port", "8000"],
            stdout=subprocess.PIPE,
            stderr=subprocess.STDOUT
        )
    
    # Wait for backend to start
    time.sleep(3)
    
    # Start frontend
    print_color("🚀 Starting React frontend (Vite)...", 'green')
    if sys.platform == "win32":
        frontend_process = subprocess.Popen(
            ["npm", "run", "dev"],
            cwd="frontend",
            creationflags=subprocess.CREATE_NEW_CONSOLE,
            shell=True
        )
    else:
        frontend_process = subprocess.Popen(
            ["npm", "run", "dev"],
            cwd="frontend",
            stdout=subprocess.PIPE,
            stderr=subprocess.STDOUT,
            shell=True
        )
    
    # Wait for frontend to start
    time.sleep(5)
    
    # Open browser
    print_color("\n📱 Opening application in browser...", 'green')
    webbrowser.open("http://localhost:5173")
    
    print_color("\n" + "=" * 60, 'blue')
    print_color("✅ SYSTEM IS RUNNING!", 'green')
    print_color("📊 Backend API: http://localhost:8000", 'blue')
    print_color("📚 API Docs: http://localhost:8000/docs", 'blue')
    print_color("🎨 Frontend: http://localhost:5173", 'blue')
    print_color("\n📋 Classes: Healthy, OCA, OPMD, Benign", 'blue')
    print_color("\n⚠️  Press Ctrl+C to stop both servers", 'yellow')
    print_color("=" * 60, 'blue')
    
    try:
        # Keep the script running
        while True:
            time.sleep(1)
    except KeyboardInterrupt:
        print_color("\n\n🛑 Stopping servers...", 'yellow')
        
        # Terminate processes
        if sys.platform == "win32":
            backend_process.terminate()
            frontend_process.terminate()
        else:
            os.kill(backend_process.pid, signal.SIGTERM)
            os.kill(frontend_process.pid, signal.SIGTERM)
        
        print_color("✅ Servers stopped", 'green')

if __name__ == "__main__":
    main()