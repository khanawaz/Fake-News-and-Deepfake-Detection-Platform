class BaseRepository {
  constructor(model) {
    this.model = model;
  }

  findById(id, options = {}) {
    return this.model.findUnique({ where: { id }, ...options });
  }

  create(data) {
    return this.model.create({ data });
  }

  delete(id) {
    return this.model.delete({ where: { id } });
  }
}

module.exports = BaseRepository;
