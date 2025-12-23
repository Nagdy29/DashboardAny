import pickle
import json  # optional, for nice formatting


# Open binary file for reading
with open("messages.bin", "rb") as bin_file:
    with open("messages.txt", "w") as txt_file:
        while True:
            try:
                # Load one object at a time
                message = pickle.load(bin_file)
                
                # Convert to string (JSON is nice for readability)
                txt_file.write(json.dumps(message) + "\n")
                
            except EOFError:
                break
