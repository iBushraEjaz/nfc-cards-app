import { useState, useEffect, useCallback } from "react";
import Head from "next/head";
import Layout from "../../components/Layout";
import Modal from "../../components/Modal";
import StatusBadge from "../../components/StatusBadge";
import { getEmployees, createEmployee, updateEmployee, deleteEmployee } from "../../utils/api";

const EMPTY_FORM = {
  full_name: "", job_title: "", department: "",
  phone: "", email: "", password: "",
};

export default function AdminEmployees() {
  const [employees, setEmployees] = useState([]);
  const [showModal, setShowModal] = useState(false);
  const [editTarget, setEditTarget] = useState(null);   // employee being edited
  const [form, setForm]             = useState(EMPTY_FORM);
  const [error, setError]           = useState("");
  const [saving, setSaving]         = useState(false);

  const load = useCallback(async () => {
    const { data } = await getEmployees();
    setEmployees(data);
  }, []);

  useEffect(() => { load(); }, [load]);

  const openAdd = () => {
    setEditTarget(null);
    setForm(EMPTY_FORM);
    setError("");
    setShowModal(true);
  };

  const openEdit = (emp) => {
    setEditTarget(emp);
    setForm({ job_title: emp.job_title, department: emp.department ?? "", phone: emp.phone ?? "" });
    setError("");
    setShowModal(true);
  };

  const closeModal = () => setShowModal(false);

  const handleSave = async (e) => {
    e.preventDefault();
    setError("");
    setSaving(true);
    try {
      if (editTarget) {
        await updateEmployee(editTarget.id, {
          job_title:  form.job_title  || undefined,
          department: form.department || undefined,
          phone:      form.phone      || undefined,
        });
      } else {
        await createEmployee(form);
      }
      await load();
      closeModal();
    } catch (err) {
      setError(err.response?.data?.detail ?? "Something went wrong");
    } finally {
      setSaving(false);
    }
  };

  const toggleActive = async (emp) => {
    await updateEmployee(emp.id, { is_active: !emp.is_active });
    await load();
  };

  const handleDelete = async (id) => {
    if (!confirm("Delete this employee permanently?")) return;
    await deleteEmployee(id);
    await load();
  };

  const baseUrl = process.env.NEXT_PUBLIC_API_URL?.replace(":8000", ":3000") ?? "";

  return (
    <>
      <Head><title>Employees — Admin</title></Head>
      <Layout title="Employees">
        <div className="row" style={{ justifyContent: "flex-end", marginBottom: "1.25rem" }}>
          <button className="btn btn-primary" onClick={openAdd}>+ Add Employee</button>
        </div>

        <div className="card table-wrap">
          <table>
            <thead>
              <tr>
                <th>Name</th>
                <th>Title</th>
                <th>Department</th>
                <th>NFC URL</th>
                <th>Status</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {employees.map((emp) => (
                <tr key={emp.id}>
                  <td style={{ fontWeight: 500 }}>{emp.full_name}</td>
                  <td className="muted">{emp.job_title}</td>
                  <td className="muted">{emp.department ?? "—"}</td>
                  <td>
                    <a
                      href={`${baseUrl}/staff/${emp.slug}`}
                      target="_blank"
                      rel="noreferrer"
                      style={{ color: "var(--clr-primary)", fontSize: "0.8rem" }}
                    >
                      /staff/{emp.slug}
                    </a>
                  </td>
                  <td><StatusBadge active={emp.is_active} /></td>
                  <td>
                    <div className="row">
                      <button className="btn btn-ghost" onClick={() => openEdit(emp)}>Edit</button>
                      <button className="btn btn-ghost" onClick={() => toggleActive(emp)}>
                        {emp.is_active ? "Deactivate" : "Activate"}
                      </button>
                      <button className="btn btn-danger" onClick={() => handleDelete(emp.id)}>Delete</button>
                    </div>
                  </td>
                </tr>
              ))}
              {employees.length === 0 && (
                <tr><td colSpan={6} style={{ textAlign: "center", color: "var(--clr-muted)", padding: "2rem" }}>No employees yet</td></tr>
              )}
            </tbody>
          </table>
        </div>

        {showModal && (
          <Modal title={editTarget ? "Edit Employee" : "Add Employee"} onClose={closeModal}>
            <form onSubmit={handleSave} className="col">
              {!editTarget && (
                <>
                  <div className="grid-2">
                    <div className="field">
                      <label>Full Name *</label>
                      <input className="input" required value={form.full_name}
                        onChange={(e) => setForm({ ...form, full_name: e.target.value })} />
                    </div>
                    <div className="field">
                      <label>Email *</label>
                      <input className="input" type="email" required value={form.email}
                        onChange={(e) => setForm({ ...form, email: e.target.value })} />
                    </div>
                  </div>
                  <div className="field">
                    <label>Initial Password *</label>
                    <input className="input" type="password" required value={form.password}
                      onChange={(e) => setForm({ ...form, password: e.target.value })} />
                  </div>
                </>
              )}

              <div className="grid-2">
                <div className="field">
                  <label>Job Title *</label>
                  <input className="input" required value={form.job_title}
                    onChange={(e) => setForm({ ...form, job_title: e.target.value })} />
                </div>
                <div className="field">
                  <label>Department</label>
                  <input className="input" value={form.department}
                    onChange={(e) => setForm({ ...form, department: e.target.value })} />
                </div>
              </div>

              <div className="field">
                <label>Phone</label>
                <input className="input" value={form.phone}
                  onChange={(e) => setForm({ ...form, phone: e.target.value })} />
              </div>

              {error && <p className="error">{error}</p>}

              <div className="row" style={{ justifyContent: "flex-end" }}>
                <button type="button" className="btn btn-ghost" onClick={closeModal}>Cancel</button>
                <button type="submit" className="btn btn-primary" disabled={saving}>
                  {saving ? "Saving…" : "Save"}
                </button>
              </div>
            </form>
          </Modal>
        )}
      </Layout>
    </>
  );
}
