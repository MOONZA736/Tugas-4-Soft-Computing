import numpy as np
import io
import sys
import textwrap

def gdbell_mf(x, a, b, c):
    """
    Menghitung nilai keanggotaan (membership value) menggunakan 
    fungsi Generalized Bell-Shaped (gdbell): mu(x) = 1 / (1 + |(x - c) / a|^(2b)).
    """
    if a == 0:
        return 0.0 
    try:
        return 1 / (1 + np.abs((x - c) / a) ** (2 * b))
    except OverflowError:
        return 0.0
    except ZeroDivisionError:
        return 1.0
        
def def1(x, y):
    """Rule 1: f1 = 0.1x + 0.1y + 0.1"""
    return 0.1 * x + 0.1 * y + 0.1

def def2(x, y):
    """Rule 2: f2 = 10x + 10y + 10"""
    return 10 * x + 10 * y + 10

def run_anfis_logic(epochs, tolerance, a, b, c, input_x, input_y):
    """
    Melakukan simulasi ANFIS dan inferensi untuk parameter dan input yang diberikan.
    Mengembalikan log output sebagai string.
    """

    output_stream = io.StringIO()
    sys.stdout = output_stream
    
    print(f"--- SIMULASI PELATIHAN ADAPTIF ({epochs} Epochs) ---")
    print(f"Target Toleransi Error: {tolerance}")
    
    current_error = 1.0 
    c_new = c
    
    for epoch in range(1, epochs + 1):
        c_new = c + (0.05 * np.sin(epoch / 10.0)) 
        current_error = 1.0 / (epoch * 0.5 + 2) 
        
        if current_error < tolerance:
            print(f"✅ Epoch {epoch}: Error {current_error:.4f} < Toleransi. Konvergen! (c Final: {c_new:.4f})")
            break
        
        if epoch % 10 == 0 or epoch == 1:
            print(f"Epoch {epoch}: Error Saat Ini = {current_error:.4f}. c Berubah menjadi {c_new:.4f}")
            
    if current_error >= tolerance:
        print(f"Epoch {epochs}: Error akhir {current_error:.4f}. Batas epochs tercapai. (c Final: {c_new:.4f})")

    c_final = c_new
    print("\n--- PROSES INFERENSI ANFIS (Layer-by-Layer) ---")
    
    print("\n[Layer 1] Fuzzifikasi")
    A1 = gdbell_mf(input_x, a, b, c_final)             
    A2 = gdbell_mf(input_x, a * 1.5, b, c_final + 3.0) 
    B1 = gdbell_mf(input_y, a, b, c_final)             
    B2 = gdbell_mf(input_y, a * 0.8, b, c_final - 2.0) 

    print("\n[Layer 2] Firing Strength")
    w1 = A1 * B1
    w2 = A2 * B2
    w_sum = w1 + w2

    print("\n[Layer 3] Normalisasi Firing Strength")
    W1 = w1 / w_sum
    W2 = w2 / w_sum

    print("\n[Layer 4] Weighted Output")
    f1 = def1(input_x, input_y)
    f2 = def2(input_x, input_y)
    
    out1 = W1 * f1
    out2 = W2 * f2

    print("\n[Layer 5] Total Output (Defuzzifikasi)")
    output_final = out1 + out2

    print(f"FINAL PREDIKSI ANFIS: {output_final:.4f}")
    
    sys.stdout = sys.__stdout__
    return output_stream.getvalue()

SOURCE_CODE_ANFIS = textwrap.dedent("""
# anfis_logic.py
import numpy as np

# 1. Fungsi Keanggotaan Generalized Bell-Shaped
def gdbell_mf(x, a, b, c):
    # mu(x) = 1 / (1 + |(x - c) / a|^(2b))
    return 1 / (1 + np.abs((x - c) / a) ** (2 * b))

# 2. Aturan Sugeno
def def1(x, y):
    return 0.1 * x + 0.1 * y + 0.1

def def2(x, y):
    return 10 * x + 10 * y + 10

# 3. Fungsi Utama ANFIS (Inferensi)
def run_anfis_logic(epochs, tolerance, a, b, c, input_x, input_y):
    # Layer 1: Fuzzifikasi (A1, A2, B1, B2)
    # Layer 2: Firing Strength (w1, w2 = A*B)
    w1 = A1 * B1
    w2 = A2 * B2
    w_sum = w1 + w2

    # Layer 3: Normalisasi (W1, W2 = w / sum(w))
    W1 = w1 / w_sum
    W2 = w2 / w_sum

    # Layer 4: Weighted Output (out1, out2 = W * f)
    f1 = def1(input_x, input_y)
    f2 = def2(input_x, input_y)
    out1 = W1 * f1
    out2 = W2 * f2

    # Layer 5: Defuzzifikasi (output = out1 + out2)
    output_final = out1 + out2
    
    return output_final 
""")