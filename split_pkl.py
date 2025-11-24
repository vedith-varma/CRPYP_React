import os

def split_pickle_file(filepath, chunk_size_mb=90):
    chunk_size = chunk_size_mb * 1024 * 1024  # Convert MB to bytes
    base_filename = os.path.basename(filepath)
    directory = os.path.dirname(filepath) or "."

    with open(filepath, 'rb') as f:
        i = 0
        while chunk := f.read(chunk_size):
            part_filename = f"{base_filename}_part{i:03d}"
            part_path = os.path.join(directory, part_filename)
            with open(part_path, 'wb') as part_file:
                part_file.write(chunk)
            print(f"✅ Wrote: {part_filename}")
            i += 1

    print(f"\n✅ Split complete. {i} parts created.")

# === USAGE ===
if __name__ == "__main__":
    # Update the filename below to the .pkl you want to split
    split_pickle_file("crop_classifier.pkl")
