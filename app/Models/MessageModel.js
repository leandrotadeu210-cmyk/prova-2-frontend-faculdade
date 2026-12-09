import { DataTypes } from 'sequelize'
import sequelize from '../../database/connections/sequelize.js'

/** Mensagem do chat: quem gravou foi o SaveMessageJob (worker da fila save-message), nunca o websocket */
const MessageModel = sequelize.define('MessageModel', {
    id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
    id_course: { type: DataTypes.INTEGER, allowNull: false },
    id_user: { type: DataTypes.INTEGER, allowNull: false },
    text: { type: DataTypes.TEXT, allowNull: false },
    sent_at: { type: DataTypes.DATE, allowNull: false, defaultValue: DataTypes.NOW }
}, {
    tableName: 'messages',
    timestamps: false
})

export default MessageModel
