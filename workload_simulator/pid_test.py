
import time

def calculate():
    while True:
        total = sum(range(100000))
        time.sleep(0.1)

if __name__ == "__main__":
    print("PID test application is running...")
    calculate()
