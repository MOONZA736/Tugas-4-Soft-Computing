import numpy as np
import pandas as pd
import random
import os

CITIES = []
DIST_MATRIX = np.array([])
N_CITIES = 0

def route_distance(route):
    """Menghitung total jarak rute."""
    global DIST_MATRIX
    d = sum(DIST_MATRIX[route[i], route[(i+1)%len(route)]] for i in range(len(route)))
    return d

def create_individual(n):
    """Membuat individu (kromosom) acak."""
    ind = list(range(n))
    random.shuffle(ind)
    return ind

def initial_population(size, n):
    """Membuat populasi awal."""
    return [create_individual(n) for _ in range(size)]

def tournament_selection(pop, k):
    """Seleksi Turnamen."""
    k_samples = random.sample(pop, k)
    return min(k_samples, key=lambda ind: route_distance(ind))

def ordered_crossover(p1, p2):
    """Crossover Terurut (Order Crossover - OX)."""
    a, b = sorted(random.sample(range(len(p1)), 2))
    child = [-1]*len(p1)
    child[a:b+1] = p1[a:b+1]

    p2_idx = 0
    for i in range(len(p1)):
        if child[i] == -1:
            while p2[p2_idx] in child:
                p2_idx += 1
            child[i] = p2[p2_idx]
    return child

def swap_mutation(ind):
    """Mutasi Swap (pertukaran 2 gen)."""
    a, b = random.sample(range(len(ind)), 2)
    ind[a], ind[b] = ind[b], ind[a]

def run_tsp_ga(pop_size, generations, tournament_k, pc, pm, elite_size, random_seed):
    """Menjalankan Algoritma Genetika TSP dan mengembalikan output log."""
    global DIST_MATRIX, CITIES, N_CITIES

    random.seed(random_seed)
    np.random.seed(random_seed)

    path = os.path.join(os.path.dirname(__file__), '3.b. TSP - AG.xlsx')
    
    if not os.path.exists(path):
        return "File data tidak ditemukan: Pastikan '3.b. TSP - AG.xlsx' berada di folder yang sama dengan app.py."
        
    try:
        df = pd.read_excel(path, index_col=0)
        CITIES = list(df.index)
        DIST_MATRIX = df.values.astype(float)
        N_CITIES = len(CITIES)
    except Exception as e:
        return f"Gagal memproses data Excel: {e}. Pastikan 'openpyxl' terinstal dan format file benar."

    pop = initial_population(pop_size, N_CITIES)
    best = min(pop, key=lambda ind: route_distance(ind))
    best_dist = route_distance(best)
    log = []
    
    for g in range(generations):
        new_pop = []
        
        pop = sorted(pop, key=lambda ind: route_distance(ind))
        current_best_dist = route_distance(pop[0])
        
        if current_best_dist < best_dist:
            best = pop[0][:]
            best_dist = current_best_dist

        new_pop.extend(pop[:elite_size])
        
        while len(new_pop) < pop_size:
            p1 = tournament_selection(pop, tournament_k)
            p2 = tournament_selection(pop, tournament_k)
            
            if random.random() < pc:
                child = ordered_crossover(p1, p2)
            else:
                child = p1[:]
            
            if random.random() < pm:
                swap_mutation(child)
            
            new_pop.append(child)
        
        pop = new_pop
        
        if g == 0 or (g + 1) % (generations // 10) == 0 or g == generations - 1:
            log.append(f"Gen {g+1}/{generations}: Jarak Terbaik = {best_dist:.4f}")

    best_route = [CITIES[i] for i in best]
    
    log.append("\n" + "="*50)
    log.append("** Hasil Akhir **")
    log.append(f"Rute terbaik: {' -> '.join(best_route + [best_route[0]])}")
    log.append(f"Jarak total: {best_dist:.4f}")
    log.append("="*50)

    return "\n".join(log)

SOURCE_CODE_TSP = """
import numpy as np
import pandas as pd
import random
import os

# ---
# 1. Baca Matrix Jarak (Diasumsikan sudah dimuat)
# ---
# Distances loaded from '3.b. TSP - AG.xlsx'
# cities, dist_matrix, n_cities are globals set by run_tsp_ga

# ---
# 2. Parameter Algoritma Default
# ---
POP_SIZE = 100
GENERATIONS = 500
TOURNAMENT_K = 5
PC = 0.9
PM = 0.2
ELITE_SIZE = 1

# ---
# 3. Fungsi bantu
# ---
def route_distance(route, dist_matrix):
    # Menghitung jarak rute
    d = sum(dist_matrix[route[i], route[(i+1)%len(route)]] for i in range(len(route)))
    return d

def create_individual(n):
    # Membuat individu acak
    ind = list(range(n))
    random.shuffle(ind)
    return ind

def initial_population(size, n):
    return [create_individual(n) for _ in range(size)]

def tournament_selection(pop, k, dist_matrix):
    # Seleksi Turnamen, memilih individu dengan jarak terpendek (terbaik)
    k_samples = random.sample(pop, k)
    return min(k_samples, key=lambda ind: route_distance(ind, dist_matrix))

def ordered_crossover(p1, p2):
    # Crossover Terurut (Order Crossover - OX)
    a, b = sorted(random.sample(range(len(p1)), 2))
    child = [-1]*len(p1)
    child[a:b+1] = p1[a:b+1]
    p2_idx = 0
    for i in range(len(p1)):
        if child[i] == -1:
            while p2[p2_idx] in child:
                p2_idx += 1
            child[i] = p2[p2_idx]
    return child

def swap_mutation(ind):
    # Mutasi Swap
    a, b = random.sample(range(len(ind)), 2)
    ind[a], ind[b] = ind[b], ind[a]

# ---
# 4. Main GA Loop
# ---
def genetic_algorithm_tsp(cities, dist_matrix, pop_size, generations, tournament_k, pc, pm, elite_size):
    n_cities = len(cities)
    pop = initial_population(pop_size, n_cities)
    
    # Inisialisasi terbaik
    best = min(pop, key=lambda ind: route_distance(ind, dist_matrix))
    best_dist = route_distance(best, dist_matrix)
    
    for g in range(generations):
        new_pop = []
        
        # Sort populasi (terbaik di depan)
        pop = sorted(pop, key=lambda ind: route_distance(ind, dist_matrix))
        current_best_dist = route_distance(pop[0], dist_matrix)
        
        # Update terbaik
        if current_best_dist < best_dist:
            best = pop[0]
            best_dist = current_best_dist
        
        # Elitism
        new_pop.extend(pop[:elite_size])
        
        while len(new_pop) < pop_size:
            # Seleksi
            p1 = tournament_selection(pop, tournament_k, dist_matrix)
            p2 = tournament_selection(pop, tournament_k, dist_matrix)
            
            # Crossover
            child = ordered_crossover(p1, p2) if random.random() < pc else p1[:]
            
            # Mutasi
            if random.random() < pm:
                swap_mutation(child)
            
            new_pop.append(child)
        
        pop = new_pop
    
    # Final Output
    final_route = [cities[i] for i in best]
    final_distance = best_dist
    
    print("\\n" + "="*20 + " HASIL AKHIR " + "="*20)
    print(f"Rute terbaik: {' -> '.join(final_route + [final_route[0]])}")
    print(f"Jarak total: {final_distance:.4f}")
    print("="*49)

"""