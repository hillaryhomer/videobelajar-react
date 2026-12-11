import { useEffect, useRef, useState } from 'react';
import Header from '../components/Header.jsx';
import Footer from '../components/Footer.jsx';
import CourseCard from '../components/CourseCard.jsx';
import { products, formatRupiah } from '../data.js';

const STORAGE_KEY = 'videobelajar-courses';
import './home-crud.css';

const tabs = ['Semua Kelas', 'Pemasaran', 'Desain', 'Pengembangan Diri', 'Bisnis'];
const categories = [...tabs.slice(1), 'Digital & Teknologi'];
const initialCourses = [
  ...products,
  ...products.slice(0, 3).map((course) => ({ ...course, id: `${course.id}-featured` })),
];

function readCourses() {
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY));
    return Array.isArray(saved) ? saved : initialCourses;
  } catch {
    return initialCourses;
  }
}

const emptyDraft = {
  title: '', category: 'Bisnis', teacher: '', role: '', price: '', image: '',
};

export default function Home() {
  const [courses, setCourses] = useState(readCourses);
  const dialogRef = useRef(null);
  const [editingCourse, setEditingCourse] = useState(null);
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [draft, setDraft] = useState(emptyDraft);
  const [notice, setNotice] = useState('');

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(courses));
    } catch {
      // The homepage is still usable when browser storage is unavailable.
    }
  }, [courses]);

  function openCreateForm() {
    setNotice('');
    setEditingCourse(null);
    setDraft(emptyDraft);
    setIsFormOpen(true);
  }

  function openEditForm(course) {
    setNotice('');
    setEditingCourse(course);
    setIsFormOpen(true);
    setDraft({
      title: course.title,
      category: course.category,
      teacher: course.teacher,
      role: course.role,
      price: String(course.price),
      image: course.image || '',
    });
  }

  function closeForm() {
    setEditingCourse(null);
    setDraft(emptyDraft);
    setIsFormOpen(false);
  }

  function saveCourse(event) {
    event.preventDefault();
    if (![draft.title, draft.teacher, draft.role].every((value) => value.trim())) {
      setNotice('Nama kelas, nama pengajar, dan jabatan wajib diisi.');
      return;
    }
    const courseData = {
      ...draft,
      title: draft.title.trim(),
      teacher: draft.teacher.trim(),
      role: draft.role.trim(),
      price: Number(draft.price),
      image: draft.image.trim() || products[0].image,
      rating: editingCourse?.rating || '5.0 (1)',
    };

    if (editingCourse) {
      setCourses((current) => current.map((course) => (
        course.id === editingCourse.id ? { ...course, ...courseData } : course
      )));
      setNotice('Data kelas berhasil diperbarui.');
    } else {
      const newCourse = { ...courseData, id: `course-${Date.now()}` };
      setCourses((current) => [newCourse, ...current]);
      setNotice('Kelas baru berhasil ditambahkan.');
    }

    closeForm();
  }

  function deleteCourse(course) {
    if (!window.confirm(`Hapus kelas “${course.title}”?`)) return;
    setCourses((current) => current.filter((item) => item.id !== course.id));
    setNotice('Kelas berhasil dihapus.');
  }

  function updateDraft(field, value) {
    setDraft((current) => ({ ...current, [field]: value }));
  }

  return <>
    <Header loggedIn />
    <main className="page home-page">
      <section className="home-hero">
        <div className="hero-shade" />
        <div className="hero-content">
          <h1>Revolusi Pembelajaran: Temukan Ilmu Baru melalui Platform Video Interaktif!</h1>
          <p>Temukan ilmu baru yang menarik dan mendalam melalui koleksi video pembelajaran berkualitas tinggi. Tidak hanya itu, Anda juga dapat berpartisipasi dalam latihan interaktif yang akan meningkatkan pemahaman Anda.</p>
          <a className="btn btn-primary" href="/products">Temukan Video Course untuk Dipelajari</a>
        </div>
      </section>

      <section className="collection">
        <div className="section-title home-collection-title">
          <div>
            <h2>Koleksi Video Pembelajaran Unggulan</h2>
            <p>Jelajahi Dunia Pengetahuan bersama Kami</p>
          </div>
          <button className="btn btn-outline" type="button" onClick={() => dialogRef.current.showModal()}>
            Kelola Kelas
          </button>
        </div>

        <div className="tabs">
          {tabs.map((category, index) => (
            <a className={index === 0 ? 'selected' : ''} href="/products" key={category}>{category}</a>
          ))}
        </div>

        <div className="product-grid">
          {courses.map((course) => <CourseCard key={course.id} course={course} />)}
        </div>
        {courses.length === 0 && <p>Belum ada kelas.</p>}

        <div className="home-cta">
          <h2>Mau Belajar Lebih Banyak?</h2>
          <p>Dapatkan rekomendasi kelas dan update terbaru.</p>
          <form onSubmit={(event) => event.preventDefault()}>
            <input type="email" placeholder="Masukkan Emailmu" aria-label="Email untuk berlangganan" />
            <button className="btn btn-secondary" type="submit">Subscribe</button>
          </form>
        </div>
      </section>
    </main>
    <Footer />

    <dialog
      ref={dialogRef}
      className="home-course-dialog"
      aria-labelledby="course-form-title"
      onClose={() => {
        closeForm();
        setNotice('');
      }}
    >
      <header>
        <h2 id="course-form-title">
          {isFormOpen ? (editingCourse ? 'Edit Kelas' : 'Tambah Kelas') : 'Kelola Kelas'}
        </h2>
        <button className="btn btn-outline" type="button" onClick={() => dialogRef.current.close()}>
          Tutup
        </button>
      </header>
      {notice && <p role="status">{notice}</p>}
      {isFormOpen ? (
          <form onSubmit={saveCourse}>
            <label>Nama kelas<input required value={draft.title} onChange={(event) => updateDraft('title', event.target.value)} placeholder="Contoh: Belajar UI/UX dari Dasar" /></label>
            <div className="course-form-row">
              <label>Kategori<select value={draft.category} onChange={(event) => updateDraft('category', event.target.value)}>{categories.map((category) => <option key={category}>{category}</option>)}</select></label>
              <label>Harga (Rp)<input required min="0" type="number" value={draft.price} onChange={(event) => updateDraft('price', event.target.value)} placeholder="150000" /></label>
            </div>
            <label>Nama pengajar<input required value={draft.teacher} onChange={(event) => updateDraft('teacher', event.target.value)} placeholder="Nama pengajar" /></label>
            <label>Jabatan pengajar<input required value={draft.role} onChange={(event) => updateDraft('role', event.target.value)} placeholder="Contoh: Product Designer" /></label>
            <label>URL gambar <span>(opsional)</span><input value={draft.image} onChange={(event) => updateDraft('image', event.target.value)} placeholder="https://..." /></label>
            <div className="course-form-actions">
              <button className="btn btn-outline" onClick={closeForm} type="button">Batal</button>
              <button className="btn btn-primary" type="submit">{editingCourse ? 'Simpan Perubahan' : 'Simpan Kelas'}</button>
            </div>
          </form>
      ) : (
        <>
          <button className="btn btn-primary" onClick={openCreateForm} type="button">Tambah Kelas</button>
          {courses.length === 0 ? <p>Belum ada kelas.</p> : (
            <ul className="home-course-list">
              {courses.map((course) => (
                <li key={course.id}>
                  <div>
                    <strong>{course.title}</strong>
                    <small>{course.category} · {formatRupiah(course.price)}</small>
                  </div>
                  <div className="course-form-actions">
                    <button className="btn btn-outline" type="button" onClick={() => openEditForm(course)}>Edit</button>
                    <button className="btn btn-outline" type="button" onClick={() => deleteCourse(course)}>Hapus</button>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </>
      )}
    </dialog>
  </>;
}
