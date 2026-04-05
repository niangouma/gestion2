localStorage.clear();
location.reload();

let etudiants = [];
let matieres = [];
let currentEditData = {};

// Initialisation
function charge() {
    const saved = localStorage.getItem("etudiants");
    const savedMatieres = localStorage.getItem("matieres");

    if (saved && savedMatieres) {
        etudiants = JSON.parse(saved);
        matieres = JSON.parse(savedMatieres);
        post();
    } else {
        fetch("index.json")
            .then(res => res.json())
            .then(data => {
                matieres = data.matieres;
                etudiants = data.etudiants;
                save();
                post();
            })
            .catch(error => {
                console.error("Erreur de chargement:", error);
                matieres = ["HTML5", "JAVASCRIPT", "LARAVEL", "PHP", "PYTHON"];
                save();
                post();
            });
    }
}

function charge() {
    // Forcer le rechargement depuis le JSON
    fetch("index.json")
        .then(res => res.json())
        .then(data => {
            matieres = data.matieres;
            etudiants = data.etudiants;
            save();
            post();
        })
        .catch(error => {
            console.error("Erreur de chargement:", error);
            matieres = ["HTML5", "JAVASCRIPT", "LARAVEL", "PHP", "PYTHON"];
            save();
            post();
        });
}

// Sauvegarder
function save() {
    localStorage.setItem("etudiants", JSON.stringify(etudiants));
    localStorage.setItem("matieres", JSON.stringify(matieres));
    showToast("Données sauvegardées", "success");
}

// Ajouter étudiant
function ajoutEtudiants() {
    const input = document.getElementById("nom");
    const nom = input.value.trim();

    if (nom === "") {
        showToast("Veuillez entrer un nom d'étudiant", "warning");
        return;
    }

    if (nom.length < 2) {
        showToast("Le nom doit contenir au moins 2 caractères", "warning");
        return;
    }

    // Vérifier si l'étudiant existe déjà
    if (etudiants.some(e => e.nom.toLowerCase() === nom.toLowerCase())) {
        showToast("Cet étudiant existe déjà", "error");
        return;
    }

    const nouvelEtudiant = {
        id: Date.now(),
        nom: nom,
        notes: {}
    };

    // Initialiser les notes pour chaque matière
    matieres.forEach(matiere => {
        nouvelEtudiant.notes[matiere] = [];
    });

    etudiants.push(nouvelEtudiant);
    input.value = "";
    save();
    post();
    showToast(`Étudiant ${nom} ajouté avec succès`, "success");
}

// Supprimer étudiant
function deleteEtudiants(id) {
    const etudiant = etudiants.find(e => e.id === id);
    if (confirm(`Êtes-vous sûr de vouloir supprimer ${etudiant.nom} ?`)) {
        etudiants = etudiants.filter(e => e.id !== id);
        save();
        post();
        showToast("Étudiant supprimé", "success");
    }
}

// Ajouter note
function ajoutNote(id, matiere) {
    const input = document.getElementById(`note-${id}-${matiere}`);
    const note = parseFloat(input.value);

    if (isNaN(note) || note < 0 || note > 20) {
        showToast("Note invalide (doit être entre 0 et 20)", "error");
        return;
    }

    const etudiant = etudiants.find(e => e.id === id);
    if (!etudiant.notes[matiere]) {
        etudiant.notes[matiere] = [];
    }
    
    etudiant.notes[matiere].push(note);
    input.value = "";
    save();
    post();
    showToast(`Note ${note} ajoutée en ${matiere}`, "success");
}

// Supprimer note
function deleteNote(id, matiere, index) {
    const etudiant = etudiants.find(e => e.id === id);
    const note = etudiant.notes[matiere][index];
    
    if (confirm(`Supprimer la note ${note} en ${matiere} ?`)) {
        etudiant.notes[matiere].splice(index, 1);
        save();
        post();
        showToast("Note supprimée", "success");
    }
}

// Modifier note
function editNote(id, matiere, index) {
    const etudiant = etudiants.find(e => e.id === id);
    const note = etudiant.notes[matiere][index];
    
    currentEditData = {
        id: id,
        matiere: matiere,
        index: index
    };
    
    document.getElementById('modalStudentName').textContent = etudiant.nom;
    document.getElementById('modalMatiere').textContent = matiere;
    document.getElementById('modalCurrentNote').textContent = note;
    document.getElementById('modalNewNote').value = note;
    document.getElementById('editModal').style.display = 'block';
}

// Sauvegarder la note modifiée
function saveEditedNote() {
    const nouvelleNote = parseFloat(document.getElementById('modalNewNote').value);
    
    if (isNaN(nouvelleNote) || nouvelleNote < 0 || nouvelleNote > 20) {
        showToast("Note invalide (doit être entre 0 et 20)", "error");
        return;
    }
    
    const etudiant = etudiants.find(e => e.id === currentEditData.id);
    etudiant.notes[currentEditData.matiere][currentEditData.index] = nouvelleNote;
    
    closeEditModal();
    save();
    post();
    showToast("Note modifiée avec succès", "success");
}

// Fermer le modal
function closeEditModal() {
    document.getElementById('editModal').style.display = 'none';
    currentEditData = {};
}

// Calculer la moyenne pour une matière
function moyenneMatiere(notes) {
    if (notes.length === 0) return 0;
    const total = notes.reduce((acc, note) => acc + note, 0);
    return total / notes.length;
}

// Calculer la moyenne générale
function moyenneGenerale(etudiant) {
    let totalNotes = 0;
    let nbNotes = 0;
    
    matieres.forEach(matiere => {
        if (etudiant.notes[matiere] && etudiant.notes[matiere].length > 0) {
            totalNotes += etudiant.notes[matiere].reduce((acc, note) => acc + note, 0);
            nbNotes += etudiant.notes[matiere].length;
        }
    });
    
    return nbNotes > 0 ? totalNotes / nbNotes : 0;
}

// Obtenir la classe de couleur pour une note
function getNoteClass(note) {
    if (note >= 16) return 'note-excellent';
    if (note >= 14) return 'note-good';
    if (note >= 10) return 'note-average';
    return 'note-poor';
}

// Affichage principal
function post() {
    document.getElementById("title").innerText = "Liste des étudiants";
    const liste = document.getElementById("liste");
    
    if (etudiants.length === 0) {
        liste.innerHTML = `
            <div class="empty-state">
                <i class="fas fa-users"></i>
                <h3>Aucun étudiant</h3>
                <p>Ajoutez votre premier étudiant pour commencer</p>
            </div>
        `;
        return;
    }

    liste.innerHTML = etudiants.map(etudiant => {
        const moyenneGen = moyenneGenerale(etudiant);
        
        return `
            <div class="student-card">
                <div class="student-header">
                    <div class="student-name">
                        <i class="fas fa-user-graduate"></i>
                        ${etudiant.nom}
                    </div>
                    <div class="student-stats">
                        <div class="stat-item">
                            <i class="fas fa-chart-line"></i>
                            Moyenne: ${moyenneGen.toFixed(2)}
                        </div>
                        <button class="icon-btn delete" onclick="deleteEtudiants(${etudiant.id})" title="Supprimer">
                            <i class="fas fa-trash"></i>
                        </button>
                    </div>
                </div>
                
                <div class="matieres-container">
                    ${matieres.map(matiere => {
                        const notes = etudiant.notes[matiere] || [];
                        const moyenne = moyenneMatiere(notes);
                        
                        return `
                            <div class="matiere-card">
                                <div class="matiere-header">
                                    <span>${matiere}</span>
                                    <span>Moy: ${moyenne.toFixed(1)}</span>
                                </div>
                                
                                <div class="notes-list">
                                    ${notes.map((note, index) => `
                                        <div class="note-item ${getNoteClass(note)}">
                                            ${note}
                                            <button class="icon-btn edit" onclick="editNote(${etudiant.id}, '${matiere}', ${index})" title="Modifier">
                                                <i class="fas fa-edit"></i>
                                            </button>
                                            <button class="icon-btn delete" onclick="deleteNote(${etudiant.id}, '${matiere}', ${index})" title="Supprimer">
                                                <i class="fas fa-times"></i>
                                            </button>
                                        </div>
                                    `).join('')}
                                </div>
                                
                                <div class="add-note-form">
                                    <input type="number" id="note-${etudiant.id}-${matiere}" 
                                           min="0" max="20" step="0.5" placeholder="Note">
                                    <button class="icon-btn add" onclick="ajoutNote(${etudiant.id}, '${matiere}')" title="Ajouter">
                                        <i class="fas fa-plus"></i>
                                    </button>
                                </div>
                            </div>
                        `;
                    }).join('')}
                </div>
            </div>
        `;
    }).join('');
}

// Classement
function montrer() {
    document.getElementById("title").innerText = "🏆 Classement des étudiants";
    const liste = document.getElementById("liste");
    
    if (etudiants.length === 0) {
        liste.innerHTML = `
            <div class="empty-state">
                <i class="fas fa-trophy"></i>
                <h3>Aucun étudiant à classer</h3>
            </div>
        `;
        return;
    }

    const sorted = [...etudiants].sort((a, b) => moyenneGenerale(b) - moyenneGenerale(a));
    
    liste.innerHTML = sorted.map((etudiant, index) => {
        const moyenne = moyenneGenerale(etudiant);
        let medal = '';
        if (index === 0) medal = '🥇';
        else if (index === 1) medal = '🥈';
        else if (index === 2) medal = '🥉';
        else medal = `${index + 1}.`;
        
        return `
            <div class="student-card">
                <div class="student-header">
                    <div class="student-name">
                        ${medal} ${etudiant.nom}
                    </div>
                    <div class="student-stats">
                        <div class="stat-item">
                            <i class="fas fa-star"></i>
                            Moyenne: ${moyenne.toFixed(2)}
                        </div>
                    </div>
                </div>
                
                <div class="matieres-container">
                    ${matieres.map(matiere => {
                        const notes = etudiant.notes[matiere] || [];
                        const moyenne = moyenneMatiere(notes);
                        return `
                            <div class="matiere-card">
                                <div class="matiere-header">
                                    <span>${matiere}</span>
                                    <span>${moyenne.toFixed(1)}</span>
                                </div>
                            </div>
                        `;
                    }).join('')}
                </div>
            </div>
        `;
    }).join('');
}

// Toutes les notes
function ToutesLesNotes() {
    document.getElementById("title").innerText = "📊 Toutes les notes";
    const liste = document.getElementById("liste");
    
    if (etudiants.length === 0) {
        liste.innerHTML = `
            <div class="empty-state">
                <i class="fas fa-chart-bar"></i>
                <h3>Aucune note à afficher</h3>
            </div>
        `;
        return;
    }

    liste.innerHTML = etudiants.map(etudiant => {
        return `
            <div class="student-card">
                <div class="student-header">
                    <div class="student-name">
                        <i class="fas fa-user"></i>
                        ${etudiant.nom}
                    </div>
                    <div class="student-stats">
                        <div class="stat-item">
                            <i class="fas fa-chart-line"></i>
                            Moyenne: ${moyenneGenerale(etudiant).toFixed(2)}
                        </div>
                    </div>
                </div>
                
                <div style="margin-top: 15px;">
                    ${matieres.map(matiere => {
                        const notes = etudiant.notes[matiere] || [];
                        if (notes.length === 0) return '';
                        
                        return `
                            <div style="margin-bottom: 10px;">
                                <strong>${matiere}:</strong> 
                                <span style="color: var(--primary);">${notes.join(', ')}</span>
                                <span style="color: #666;">(Moy: ${moyenneMatiere(notes).toFixed(1)})</span>
                            </div>
                        `;
                    }).join('')}
                </div>
            </div>
        `;
    }).join('');
}

// Statistiques
function showStatistics() {
    document.getElementById("title").innerText = "📈 Statistiques générales";
    const liste = document.getElementById("liste");
    
    if (etudiants.length === 0) {
        liste.innerHTML = `
            <div class="empty-state">
                <i class="fas fa-chart-pie"></i>
                <h3>Aucune statistique disponible</h3>
            </div>
        `;
        return;
    }

    let statsHTML = '<div class="student-card"><h3>📊 Statistiques par matière</h3>';
    
    matieres.forEach(matiere => {
        let allNotes = [];
        etudiants.forEach(etudiant => {
            if (etudiant.notes[matiere]) {
                allNotes = allNotes.concat(etudiant.notes[matiere]);
            }
        });
        
        if (allNotes.length > 0) {
            const moyenne = moyenneMatiere(allNotes);
            const max = Math.max(...allNotes);
            const min = Math.min(...allNotes);
            
            statsHTML += `
                <div class="matiere-card" style="margin: 10px 0;">
                    <div class="matiere-header">
                        <span>${matiere}</span>
                        <span>${allNotes.length} notes</span>
                    </div>
                    <div style="display: flex; gap: 15px; margin-top: 10px;">
                        <span><strong>Moyenne:</strong> ${moyenne.toFixed(2)}</span>
                        <span><strong>Max:</strong> ${max}</span>
                        <span><strong>Min:</strong> ${min}</span>
                    </div>
                </div>
            `;
        }
    });
    
    statsHTML += '</div>';
    liste.innerHTML = statsHTML;
}

// Recherche d'étudiants
function searchStudents() {
    const searchTerm = document.getElementById('search').value.toLowerCase();
    const cards = document.querySelectorAll('.student-card');
    
    cards.forEach((card, index) => {
        const etudiant = etudiants[index];
        const matches = etudiant.nom.toLowerCase().includes(searchTerm);
        card.style.display = matches ? 'block' : 'none';
    });
}

// Exporter les données
function exportData() {
    const data = {
        matieres: matieres,
        etudiants: etudiants,
        exportDate: new Date().toISOString()
    };
    
    const dataStr = JSON.stringify(data, null, 2);
    const dataUri = 'data:application/json;charset=utf-8,'+ encodeURIComponent(dataStr);
    
    const exportFileDefaultName = `etudiants_${new Date().toISOString().split('T')[0]}.json`;
    
    const linkElement = document.createElement('a');
    linkElement.setAttribute('href', dataUri);
    linkElement.setAttribute('download', exportFileDefaultName);
    linkElement.click();
    
    showToast("Données exportées avec succès", "success");
}

// Notifications Toast
function showToast(message, type = 'success') {
    const toast = document.getElementById('toast');
    const toastMessage = document.getElementById('toastMessage');
    
    toast.className = `toast ${type}`;
    toastMessage.textContent = message;
    
    // Changer l'icône selon le type
    const icon = toast.querySelector('i');
    icon.className = type === 'success' ? 'fas fa-check-circle' : 
                   type === 'error' ? 'fas fa-exclamation-circle' : 
                   'fas fa-exclamation-triangle';
    
    toast.classList.add('show');
    
    setTimeout(() => {
        toast.classList.remove('show');
    }, 3000);
}

// Fermer le modal en cliquant à l'extérieur
window.onclick = function(event) {
    const modal = document.getElementById('editModal');
    if (event.target === modal) {
        closeEditModal();
    }
}

// Gérer les entrées clavier
document.addEventListener('keydown', function(event) {
    if (event.key === 'Escape') {
        closeEditModal();
    }
    
    if (event.key === 'Enter' && document.getElementById('editModal').style.display === 'block') {
        saveEditedNote();
    }
});

// Lancer l'application
charge();