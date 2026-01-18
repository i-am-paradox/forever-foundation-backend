"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
var __param = (this && this.__param) || function (paramIndex, decorator) {
    return function (target, key) { decorator(target, key, paramIndex); }
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.VolunteersController = void 0;
const common_1 = require("@nestjs/common");
const volunteers_service_1 = require("./volunteers.service");
const jwt_auth_guard_1 = require("../auth/jwt-auth.guard");
const current_user_decorator_1 = require("../common/decorators/current-user.decorator");
const public_decorator_1 = require("../common/decorators/public.decorator");
const apply_mission_dto_1 = require("./dto/apply-mission.dto");
const mission_filter_dto_1 = require("./dto/mission-filter.dto");
let VolunteersController = class VolunteersController {
    volunteersService;
    constructor(volunteersService) {
        this.volunteersService = volunteersService;
    }
    async getMissions(filter) {
        return this.volunteersService.getMissions(filter);
    }
    async getFeaturedMissions() {
        return this.volunteersService.getFeaturedMissions();
    }
    async getMission(id) {
        return this.volunteersService.getMission(id);
    }
    async applyForMission(user, applyDto) {
        return this.volunteersService.applyForMission(user.auth0Id, applyDto);
    }
    async getMyApplications(user) {
        return this.volunteersService.getUserApplications(user.auth0Id);
    }
    async withdrawApplication(user, id) {
        return this.volunteersService.withdrawApplication(user.auth0Id, id);
    }
};
exports.VolunteersController = VolunteersController;
__decorate([
    (0, public_decorator_1.Public)(),
    (0, common_1.Get)('missions'),
    __param(0, (0, common_1.Query)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [mission_filter_dto_1.MissionFilterDto]),
    __metadata("design:returntype", Promise)
], VolunteersController.prototype, "getMissions", null);
__decorate([
    (0, public_decorator_1.Public)(),
    (0, common_1.Get)('missions/featured'),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", []),
    __metadata("design:returntype", Promise)
], VolunteersController.prototype, "getFeaturedMissions", null);
__decorate([
    (0, public_decorator_1.Public)(),
    (0, common_1.Get)('missions/:id'),
    __param(0, (0, common_1.Param)('id')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", Promise)
], VolunteersController.prototype, "getMission", null);
__decorate([
    (0, common_1.UseGuards)(jwt_auth_guard_1.JwtAuthGuard),
    (0, common_1.Post)('apply'),
    __param(0, (0, current_user_decorator_1.CurrentUser)()),
    __param(1, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, apply_mission_dto_1.ApplyMissionDto]),
    __metadata("design:returntype", Promise)
], VolunteersController.prototype, "applyForMission", null);
__decorate([
    (0, common_1.UseGuards)(jwt_auth_guard_1.JwtAuthGuard),
    (0, common_1.Get)('applications'),
    __param(0, (0, current_user_decorator_1.CurrentUser)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], VolunteersController.prototype, "getMyApplications", null);
__decorate([
    (0, common_1.UseGuards)(jwt_auth_guard_1.JwtAuthGuard),
    (0, common_1.Put)('applications/:id/withdraw'),
    __param(0, (0, current_user_decorator_1.CurrentUser)()),
    __param(1, (0, common_1.Param)('id')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, String]),
    __metadata("design:returntype", Promise)
], VolunteersController.prototype, "withdrawApplication", null);
exports.VolunteersController = VolunteersController = __decorate([
    (0, common_1.Controller)('volunteers'),
    __metadata("design:paramtypes", [volunteers_service_1.VolunteersService])
], VolunteersController);
//# sourceMappingURL=volunteers.controller.js.map