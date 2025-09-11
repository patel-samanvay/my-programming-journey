#!/usr/bin/env python3
import os
import subprocess
import time
import tkinter as tk
from tkinter import filedialog, messagebox

# -------------------- Configuration --------------------
ENCRYPTED_EXTENSIONS = ['.enc', '.gpg', '.aes', '.pgp', '.zip', '.7z']

# -------------------- Utility Functions --------------------

def log(msg):
    print(f"[{time.ctime()}] {msg}")

def is_encrypted_file(filename):
    ext = os.path.splitext(filename)[1].lower()
    return ext in ENCRYPTED_EXTENSIONS

def scan_folder(folder):
    total_files = 0
    total_size = 0
    encrypted_files = []
    all_files = []

    for root, dirs, files in os.walk(folder):
        for f in files:
            file_path = os.path.join(root, f)
            all_files.append(file_path)
            total_files += 1
            try:
                total_size += os.path.getsize(file_path)
            except:
                pass
            if is_encrypted_file(f):
                encrypted_files.append(file_path)

    return all_files, total_files, total_size, encrypted_files

def print_progress(current, total):
    percent = (current / total) * 100
    print(f"Progress: {percent:.2f}%", end='\r')

def overwrite_file(path, chunk_size=1024*1024):
    """Overwrite a file in chunks before deleting"""
    try:
        size = os.path.getsize(path)
        with open(path, "r+b") as f:
            written = 0
            while written < size:
                write_size = min(chunk_size, size - written)
                f.write(os.urandom(write_size))
                written += write_size
        os.remove(path)
        log(f"✔ Wiped file: {path}")
    except Exception as e:
        log(f"❌ Failed to wipe {path}: {e}")

def wipe_folder(folder):
    all_files, total_files, total_size, encrypted_files = scan_folder(folder)

    # Show summary and warning if encrypted files found
    msg = f"Folder to wipe: {folder}\nTotal files: {total_files}\nTotal size: {total_size / (1024*1024):.2f} MB"
    if encrypted_files:
        msg += f"\n⚠️ Encrypted files detected: {len(encrypted_files)}\nThey will also be wiped!"
    confirm = messagebox.askyesno("Confirm Wipe", msg)
    if not confirm:
        return

    start_time = time.time()
    processed = 0
    for f in all_files:
        overwrite_file(f)
        processed += 1
        print_progress(processed, total_files)
    # Remove empty folders
    for root, dirs, _ in os.walk(folder, topdown=False):
        for d in dirs:
            try:
                os.rmdir(os.path.join(root, d))
            except:
                pass
    os.rmdir(folder)
    end_time = time.time()
    messagebox.showinfo("Done", f"Folder wiped!\nTime taken: {end_time - start_time:.2f} seconds")

# -------------------- Disk Wiping Functions --------------------

def get_disk_info(disk):
    """Detect disk type and encryption"""
    info = subprocess.getoutput(f"lsblk -o NAME,TYPE,SIZE,FSTYPE {disk}")
    encrypted = "crypt" in info.lower()
    rotational = subprocess.getoutput(f"cat /sys/block/{os.path.basename(disk)}/queue/rotational")
    is_ssd = rotational.strip() == "0"
    return encrypted, is_ssd

def purge_disk(disk):
    encrypted, is_ssd = get_disk_info(disk)
    log(f"Disk {disk} | Encrypted: {encrypted} | SSD: {is_ssd}")
    try:
        if encrypted and is_ssd:
            log("Performing cryptographic erase (NVMe/SSD)")
            subprocess.run(["nvme", "format", disk, "-s", "1"], check=True)
        elif encrypted:
            log("Purging LUKS encrypted disk")
            subprocess.run(["cryptsetup", "luksErase", disk], check=True)
        elif is_ssd:
            log("Secure erase SSD using hdparm")
            subprocess.run(["hdparm", "--user-master", "u", "--security-erase", "password", disk], check=True)
        else:
            log("Shredding HDD")
            subprocess.run(["shred", "-v", "-n", "3", disk], check=True)
        log(f"✔ Disk {disk} wiped successfully")
    except Exception as e:
        log(f"❌ Failed to wipe disk {disk}: {e}")

# -------------------- GUI --------------------

root = tk.Tk()
root.title("Data Wiper")

tk.Label(root, text="Select Wipe Mode", font=("Arial", 14)).pack(pady=10)

def select_folder():
    folder = filedialog.askdirectory()
    if folder:
        wipe_folder(folder)

def select_disk():
    disks = subprocess.getoutput("lsblk -dn -o NAME,SIZE").splitlines()
    win = tk.Toplevel(root)
    win.title("Select Disk")
    for d in disks:
        parts = d.split()
        disk_name = f"/dev/{parts[0]}"
        disk_size = parts[1]
        btn = tk.Button(win, text=f"{disk_name} ({disk_size})", 
                        command=lambda d=disk_name: confirm_disk(d, win))
        btn.pack(pady=5)

def confirm_disk(disk, win):
    confirm = messagebox.askyesno("WARNING", f"⚠️ This will WIPE the entire disk:\n{disk}\nAre you sure?")
    if confirm:
        start_time = time.time()
        purge_disk(disk)
        end_time = time.time()
        messagebox.showinfo("Done", f"Disk wiped!\nTime taken: {end_time - start_time:.2f} seconds")
    win.destroy()

tk.Button(root, text="Wipe Folder", width=20, command=select_folder).pack(pady=5)
tk.Button(root, text="Wipe Disk", width=20, command=select_disk).pack(pady=5)
tk.Button(root, text="Exit", width=20, command=root.quit).pack(pady=20)

root.mainloop()
